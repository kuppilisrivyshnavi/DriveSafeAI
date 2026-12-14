import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Crosshair,
  Database,
  FileText,
  Info,
  Loader2,
  MapPin,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import { HazardStatusBadge, HazardTypeBadge, SimulatedBadge } from '../../components/shared/Badges';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { CONFIDENCE_OPTIONS, usePreferences } from '../../app/providers/PreferencesProvider';
import { demoDetection } from '../../data/demoConfig';
import { hazardTypes, severityLevels } from '../../data/mockHazards';

function RoadScene({ detection, showBox }) {
  return (
    <div className="road-scene">
      <svg viewBox="0 0 760 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8d8e8" />
            <stop offset="100%" stopColor="#e8eef4" />
          </linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6c7784" />
            <stop offset="100%" stopColor="#48525e" />
          </linearGradient>
        </defs>
        <rect width="760" height="430" fill="url(#sky)" />
        <rect y="150" width="760" height="90" fill="#b8c8d6" opacity="0.7" />
        {[40, 150, 260, 390, 520, 650].map((x, index) => (
          <rect
            key={x}
            x={x}
            y={86 + (index % 3) * 16}
            width={index % 2 ? 74 : 58}
            height={110 - (index % 3) * 16}
            rx="3"
            fill={index % 2 ? '#93a6b8' : '#a7b8c8'}
          />
        ))}
        <rect y="170" width="760" height="260" fill="url(#road)" />
        <path d="M0 208 L760 208 L760 222 L0 222 Z" fill="#66717e" />
        <path d="M0 410 L760 410 L760 430 L0 430 Z" fill="#3c454f" />
        {[190, 264, 338, 412].map((y, index) => (
          <rect
            key={y}
            x={index * 12}
            y={y}
            width="760"
            height={index === 0 ? 4 : 6}
            fill="#e6ebef"
            opacity={0.7 - index * 0.08}
            transform="skewX(-2)"
          />
        ))}
        <path d="M80 430 L300 220" stroke="#d9dfe5" strokeWidth="3" strokeDasharray="34 26" opacity="0.8" />
        <path d="M680 430 L480 220" stroke="#d9dfe5" strokeWidth="3" strokeDasharray="34 26" opacity="0.8" />
        <path d="M390 448 C360 405 300 361 250 333 C216 314 205 285 223 268 C241 251 271 259 286 278 C311 310 328 361 358 399 C376 422 388 436 400 444 Z" fill="#262e37" />
        <path d="M390 448 C365 409 313 371 267 343 C239 326 229 301 243 288 C256 276 280 284 293 302 C315 333 335 375 363 409 C378 428 389 440 400 446 Z" fill="#323b46" />
        <ellipse cx="327" cy="358" rx="42" ry="19" fill="#1b222a" />
        <ellipse cx="324" cy="353" rx="31" ry="13" fill="#11171d" />
        <path d="M150 300 L210 300 L190 318 L136 318 Z" fill="#7b8794" opacity="0.55" />
      </svg>

      {detection && showBox && (
        <div
          className="bbox"
          data-label={`${hazardTypes.find((type) => type.value === detection.hazard_type)?.label || 'Hazard'} ${Math.round(detection.confidence * 100)}%`}
          style={{ left: '30%', top: '57%', width: '23%', height: '26%' }}
        />
      )}
    </div>
  );
}

function sourceName(source) {
  if (source === 'uploaded_video') return 'Uploaded video';
  if (source === 'camera') return 'Webcam frame';
  return 'Recorded demo';
}

export default function LiveDetection() {
  const { user } = useAuth();
  const { hazards, observe } = useDemoData();
  const { preferences, setPreference } = usePreferences();
  const [mode, setMode] = useState('demo');
  const [session, setSession] = useState('idle');
  const [detections, setDetections] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [severity, setSeverity] = useState(demoDetection.severity);
  const [notes, setNotes] = useState('');
  const [manualType, setManualType] = useState('pothole');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [cameraState, setCameraState] = useState('idle');
  const [cameraError, setCameraError] = useState('');
  const [cameras, setCameras] = useState([]);
  const [cameraId, setCameraId] = useState(preferences.preferredCameraId || '');
  const [upload, setUpload] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const autoFollowRef = useRef(true);
  const audioContextRef = useRef(null);

  const threshold = preferences.confidenceThreshold ?? 0.75;
  const latest = detections.find((item) => item.id === selectedId) || detections[0] || null;
  const latestAccepted = latest ? latest.confidence >= threshold : false;
  const acceptedCount = detections.filter((item) => item.confidence >= threshold).length;
  const skippedCount = detections.length - acceptedCount;
  const sessionRunning = session === 'running';

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraState('idle');
  }, []);

  const primeAudio = useCallback(() => {
    if (!preferences.soundAlerts) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioContextRef.current) audioContextRef.current = new AudioContextClass();
      if (audioContextRef.current.state === 'suspended') audioContextRef.current.resume();
    } catch {
      // Sound is optional; a blocked audio context should not affect detection.
    }
  }, [preferences.soundAlerts]);

  const playAlertTone = useCallback(() => {
    if (!preferences.soundAlerts) return;
    primeAudio();
    const context = audioContextRef.current;
    if (!context) return;
    try {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.2);
    } catch {
      // Ignore optional alert failures.
    }
  }, [preferences.soundAlerts, primeAudio]);

  useEffect(() => {
    if (mode !== 'webcam') stopCamera();
  }, [mode, stopCamera]);

  useEffect(() => () => {
    stopCamera();
    if (audioContextRef.current?.close) audioContextRef.current.close().catch(() => {});
  }, [stopCamera]);

  useEffect(
    () => () => {
      if (upload?.url) URL.revokeObjectURL(upload.url);
    },
    [upload]
  );

  const addDetection = useCallback((sourceMode) => {
    const next = {
      ...demoDetection,
      id: `det-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      source: sourceMode === 'upload' ? 'uploaded_video' : sourceMode === 'webcam' ? 'camera' : 'demo',
      confidence: Number((0.62 + Math.random() * 0.36).toFixed(2)),
      latitude: demoDetection.latitude + (Math.random() - 0.5) * 0.00004,
      longitude: demoDetection.longitude + (Math.random() - 0.5) * 0.00004,
      observed_at: new Date().toISOString(),
    };
    setDetections((current) => [next, ...current].slice(0, 8));
    if (autoFollowRef.current && next.confidence >= threshold) setSelectedId(next.id);
    if (next.confidence >= threshold) playAlertTone();
  }, [playAlertTone, threshold]);

  useEffect(() => {
    if (session !== 'running' || mode === 'manual') return undefined;
    const timer = setInterval(() => addDetection(mode), 3400);
    return () => clearInterval(timer);
  }, [session, mode, addDetection]);

  const changeMode = (next) => {
    if (next === mode) return;
    if (next !== 'webcam') stopCamera();
    setMode(next);
    setSession('idle');
    setDetections([]);
    setSelectedId(null);
    setResult(null);
    setCameraError('');
    setNotes('');
    autoFollowRef.current = true;
  };

  const startCamera = useCallback(async (deviceId = cameraId) => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not available in this browser. Use the recorded demo or upload a video instead.');
      setCameraState('error');
      return false;
    }
    setCameraState('requesting');
    try {
      const constraints = { video: deviceId ? { deviceId: { exact: deviceId } } : true, audio: false };
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (error) {
        if (!deviceId || error?.name !== 'OverconstrainedError') throw error;
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      const track = stream.getVideoTracks()[0];
      const activeId = track?.getSettings?.().deviceId || deviceId;
      if (activeId) {
        setCameraId(activeId);
        setPreference('preferredCameraId', activeId);
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      setCameras(devices.filter((device) => device.kind === 'videoinput'));
      setCameraState('ready');
      return true;
    } catch (error) {
      setCameraState('error');
      setCameraError(
        error?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Use the recorded demo or upload a video instead.'
          : error?.name === 'NotFoundError'
            ? 'No camera was found. Use the recorded demo or upload a video instead.'
            : 'The camera could not be started. Use the recorded demo or upload a video instead.'
      );
      return false;
    }
  }, [cameraId, setPreference]);

  const switchCamera = async (nextId) => {
    setCameraId(nextId);
    setPreference('preferredCameraId', nextId);
    if (mode !== 'webcam') return;
    stopCamera();
    await startCamera(nextId);
  };

  const startSession = async () => {
    if (mode === 'manual') return;
    if (mode === 'upload' && !upload) {
      toast.error('Choose a video file before starting the session.');
      return;
    }
    primeAudio();
    if (mode === 'webcam' && cameraState !== 'ready') {
      const ready = await startCamera(cameraId);
      if (!ready) return;
    }
    autoFollowRef.current = true;
    setResult(null);
    setDetections([]);
    setSelectedId(null);
    setSession('running');
    addDetection(mode);
  };

  const stopSession = () => {
    setSession('idle');
    if (mode === 'webcam') stopCamera();
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      toast.error('Choose a video file.');
      return;
    }
    if (file.size > 80 * 1024 * 1024) {
      toast.error('Choose a video smaller than 80 MB.');
      return;
    }
    const url = URL.createObjectURL(file);
    setUpload({ name: file.name, url });
    setSession('idle');
    setDetections([]);
    setSelectedId(null);
    setResult(null);
    autoFollowRef.current = true;
    toast.success('Video loaded in this browser.');
    event.target.value = '';
  };

  const removeUpload = () => {
    setUpload(null);
    setSession('idle');
    setDetections([]);
    setSelectedId(null);
    setResult(null);
  };

  const clearQueue = () => {
    setDetections([]);
    setSelectedId(null);
    autoFollowRef.current = true;
  };

  const handleSubmit = () => {
    const isManual = mode === 'manual';
    if (!isManual && !latest) return;
    if (!isManual && latest.confidence < threshold) {
      toast.error(`This detection is below the ${Math.round(threshold * 100)}% confidence threshold.`);
      return;
    }

    const payload = isManual
      ? {
          hazard_type: manualType,
          severity,
          source: 'manual',
          confidence: null,
          latitude: demoDetection.latitude,
          longitude: demoDetection.longitude,
          location_accuracy_m: 24.5,
          location_label: demoDetection.nearLabel,
          notes: preferences.includeNotes ? notes.trim() : '',
          observed_at: new Date().toISOString(),
        }
      : {
          ...latest,
          severity,
          source: latest.source,
          notes: preferences.includeNotes ? notes.trim() : '',
        };

    setSubmitting(true);
    try {
      const outcome = observe(payload, { email: user?.email, name: user?.name });
      setResult(outcome);
      setSession('idle');
      const confirmed = outcome.observation.match_result === 'existing_hazard_confirmed';
      toast.success(
        confirmed
          ? `Existing hazard ${outcome.hazard.hazard_id} confirmed.`
          : `New shared hazard ${outcome.hazard.hazard_id} created.`
      );
    } catch (error) {
      toast.error('Could not submit this observation.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSession('idle');
    setDetections([]);
    setSelectedId(null);
    setResult(null);
    setNotes('');
    setSeverity(demoDetection.severity);
    setCameraError('');
    if (mode === 'webcam') stopCamera();
    autoFollowRef.current = true;
  };

  const selectedType = mode === 'manual' ? manualType : latest?.hazard_type;
  const nearbyMatch = selectedType
    ? hazards.find(
        (hazard) =>
          hazard.hazard_type === selectedType &&
          ['active', 'pending', 'under_repair'].includes(hazard.status)
      )
    : null;

  const sessionLabel = sessionRunning ? 'Session running' : session === 'paused' ? 'Session paused' : 'Session ready';

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Live detection - simulated pipeline"
        title="Observe a road defect"
        description="Run the simulated detector on a recorded demo, your webcam or a video you choose, then submit the observation to the shared hazard store."
        actions={
          <>
            <Link to="/driver/hazards" className="btn btn-secondary">
              <MapPin size={16} /> Hazard map
            </Link>
            <Link to="/driver/route-planner" className="btn btn-primary">
              <ArrowRight size={16} /> Check route
            </Link>
          </>
        }
      />

      <div className="detection-layout">
        <div className="flex flex-col gap-4">
          <div className="card overflow-hidden">
            <div className="card-head">
              <div>
                <h2 className="card-title">Detection source</h2>
                <p className="section-note">A simulated detector overlay runs on the selected source.</p>
              </div>
              <SimulatedBadge>Not a live model</SimulatedBadge>
            </div>

            <div className="px-5 pb-5 pt-0 md:px-6">
              <div className="segmented mb-2 w-full">
                <button type="button" className={mode === 'demo' ? 'active flex-1' : 'flex-1'} onClick={() => changeMode('demo')}>
                  <span className="inline-flex items-center gap-1.5"><Play size={12} /> Demo</span>
                </button>
                <button type="button" className={mode === 'webcam' ? 'active flex-1' : 'flex-1'} onClick={() => changeMode('webcam')}>
                  <span className="inline-flex items-center gap-1.5"><Video size={12} /> Webcam</span>
                </button>
                <button type="button" className={mode === 'upload' ? 'active flex-1' : 'flex-1'} onClick={() => changeMode('upload')}>
                  <span className="inline-flex items-center gap-1.5"><Upload size={12} /> Upload</span>
                </button>
                <button type="button" className={mode === 'manual' ? 'active flex-1' : 'flex-1'} onClick={() => changeMode('manual')}>
                  <span className="inline-flex items-center gap-1.5"><FileText size={12} /> Manual</span>
                </button>
              </div>
              <p className="mb-3 text-[10px] leading-relaxed text-muted">
                Demo uses the bundled road simulation. Upload plays a video file you choose and keeps it in this
                browser; nothing is uploaded to a server.
              </p>

              {mode === 'upload' && (
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={handleUpload} />
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>
                    <Upload size={14} /> {upload ? 'Choose another video' : 'Choose video'}
                  </button>
                  {upload ? (
                    <>
                      <span className="min-w-0 flex-1 truncate text-[11px] text-muted" title={upload.name}>{upload.name}</span>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={removeUpload}>
                        <Trash2 size={14} /> Remove
                      </button>
                    </>
                  ) : (
                    <span className="text-[11px] text-muted">No file selected. MP4 or WebM recommended.</span>
                  )}
                </div>
              )}

              {mode === 'webcam' && (
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <label htmlFor="camera-device" className="text-[11px] font-medium text-muted">Camera</label>
                  <select
                    id="camera-device"
                    className="select max-w-[260px]"
                    value={cameraId}
                    onChange={(event) => switchCamera(event.target.value)}
                    disabled={cameraState === 'requesting'}
                  >
                    {cameras.length === 0 && <option value="">Default camera</option>}
                    {cameraId && !cameras.some((camera) => camera.deviceId === cameraId) && (
                      <option value={cameraId}>Saved camera</option>
                    )}
                    {cameras.map((camera, index) => (
                      <option key={camera.deviceId || index} value={camera.deviceId}>
                        {camera.label || `Camera ${index + 1}`}
                      </option>
                    ))}
                  </select>
                  {cameraState === 'ready' && <span className="badge badge-ok">Live preview</span>}
                  {cameraState === 'error' && <span className="badge badge-danger">Unavailable</span>}
                </div>
              )}

              <div className="video-stage">
                {mode === 'manual' ? (
                  <div className="flex flex-col items-center justify-center px-8 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-white">
                      <FileText size={22} />
                    </span>
                    <div className="mt-3 text-[14px] font-semibold text-white">Manual report mode</div>
                    <p className="mt-1 max-w-[360px] text-[11.5px] leading-relaxed text-[#9db2c6]">
                      No detection is run. Choose a hazard type and submit an approximate location. Manual
                      reports are created as pending verification.
                    </p>
                  </div>
                ) : mode === 'upload' ? (
                  upload ? (
                    <video key={upload.url} src={upload.url} controls muted playsInline />
                  ) : (
                    <div className="flex flex-col items-center justify-center px-8 text-center">
                      <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-white">
                        <Upload size={22} />
                      </span>
                      <div className="mt-3 text-[14px] font-semibold text-white">Choose a video to begin</div>
                      <p className="mt-1 max-w-[360px] text-[11.5px] leading-relaxed text-[#9db2c6]">
                        The file is read locally in this browser. Use footage that was recorded safely, not
                        while driving.
                      </p>
                    </div>
                  )
                ) : mode === 'webcam' ? (
                  <>
                    <video
                      ref={videoRef}
                      muted
                      playsInline
                      style={{ display: cameraState === 'ready' ? 'block' : 'none' }}
                    />
                    {cameraState !== 'ready' && (
                      <div className="flex flex-col items-center justify-center px-8 text-center">
                        <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-white">
                          <Camera size={22} />
                        </span>
                        <div className="mt-3 text-[14px] font-semibold text-white">
                          {cameraState === 'requesting' ? 'Requesting camera...' : 'Camera preview'}
                        </div>
                        <p className="mt-1 max-w-[360px] text-[11.5px] leading-relaxed text-[#9db2c6]">
                          {cameraError || 'Allow camera access in your browser. Nothing is recorded or uploaded.'}
                        </p>
                        <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={startCamera} disabled={cameraState === 'requesting'}>
                          {cameraState === 'requesting' ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                          Enable camera
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <RoadScene detection={latest} showBox={preferences.showBoundingBox} />
                )}

                <div className="video-overlay-grid" />
                <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0d1b2a]/80 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        sessionRunning ? 'animate-pulse bg-[#f0b429]' : session === 'paused' ? 'bg-[#f0b429]' : 'bg-[#78d5a8]'
                      }`}
                    />
                    {mode === 'manual'
                      ? 'Manual input'
                      : mode === 'upload'
                        ? upload
                          ? 'Uploaded video'
                          : 'Waiting for video'
                        : mode === 'webcam' && cameraState === 'ready'
                          ? sessionRunning
                            ? 'Webcam session'
                            : 'Webcam preview'
                          : 'Illustrative road frame'}
                  </span>
                  {latest && (
                    <span className="rounded-md bg-[#f0b429] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#241c05]">
                      Simulated detection
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10.5px] leading-relaxed text-muted">
                  Overlay is illustrative. No YOLO model or backend inference is connected in this prototype.
                </p>
                {mode !== 'manual' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {session === 'idle' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={startSession}
                        disabled={mode === 'upload' && !upload}
                        title={mode === 'upload' && !upload ? 'Choose a video first' : undefined}
                      >
                        <Play size={14} /> Start session
                      </button>
                    )}
                    {sessionRunning && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSession('paused')}>
                        <Pause size={14} /> Pause
                      </button>
                    )}
                    {session === 'paused' && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => { primeAudio(); setSession('running'); }}>
                        <Play size={14} /> Resume
                      </button>
                    )}
                    {session !== 'idle' && (
                      <button type="button" className="btn btn-danger-ghost btn-sm" onClick={stopSession}>
                        <Square size={13} /> Stop
                      </button>
                    )}
                  </div>
                )}
              </div>

              {mode !== 'manual' && (
                <div className="mt-2 flex items-center gap-2 text-[10.5px] text-muted">
                  <span className={`h-1.5 w-1.5 rounded-full ${sessionRunning ? 'bg-warn' : session === 'paused' ? 'bg-warn' : 'bg-ok'}`} />
                  <span>{sessionLabel}</span>
                  <span className="text-faint">/</span>
                  <span>{detections.length} detected in queue</span>
                  <span className="text-faint">/</span>
                  <span>{mode === 'webcam' && cameraState !== 'ready' ? 'Camera not enabled' : 'Simulated 3.4 s interval'}</span>
                </div>
              )}

              {detections.length > 0 && (
                <div className="mt-4 border-t border-line pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      Detection queue
                    </div>
                    <button type="button" className="link-button text-[10.5px]" onClick={clearQueue}>
                      Clear queue
                    </button>
                  </div>
                  <div className="mt-2 max-h-[190px] space-y-1.5 overflow-y-auto pr-1">
                    {detections.map((item, index) => {
                      const active = latest?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`flex w-full flex-wrap items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            active ? 'border-brand bg-brand-soft/50' : 'border-line bg-surface hover:bg-surface-soft'
                          }`}
                          onClick={() => {
                            autoFollowRef.current = false;
                            setSelectedId(item.id);
                          }}
                        >
                          <span className="mono text-[10px] text-muted">{String(detections.length - index).padStart(2, '0')}</span>
                          <HazardTypeBadge type={item.hazard_type} />
                          <span className="text-[10.5px] font-semibold text-ink">{Math.round(item.confidence * 100)}%</span>
                          <span className={`badge ${item.confidence >= threshold ? 'badge-ok' : 'badge-neutral'}`}>
                            {item.confidence >= threshold ? 'Accepted' : 'Skipped'}
                          </span>
                          <span className="text-[10px] text-muted">{sourceName(item.source)}</span>
                          <span className="ml-auto text-[10px] tabular text-faint">
                            {new Date(item.observed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                          {active && <span className="badge badge-info">Selected</span>}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[10px] leading-relaxed text-faint">
                    Select a queued detection to review it. Submitting uses the selected detection location and
                    type. Multiple detections within 60 m of the same type attach to one hazard.
                  </p>
                </div>
              )}
            </div>
          </div>

          {result && (
            <div className="card card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg bg-ok-soft text-ok">
                    <CheckCircle2 size={19} />
                  </span>
                  <div>
                    <h2 className="text-[15px] font-semibold text-ink">
                      {result.observation.match_result === 'existing_hazard_confirmed'
                        ? 'Existing hazard confirmed'
                        : 'New shared hazard created'}
                    </h2>
                    <p className="mt-1 text-[12px] leading-relaxed text-secondary">
                      {result.observation.match_result === 'existing_hazard_confirmed'
                        ? 'The observation was matched to a nearby hazard of the same type. The observation count increased; the hazard count did not.'
                        : 'No matching hazard was found within 60 m, so a new shared hazard record was created.'}
                    </p>
                  </div>
                </div>
                <HazardStatusBadge status={result.hazard.status} />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-line bg-surface-soft p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Hazard</div>
                  <div className="mt-1 mono text-ink">{result.hazard.hazard_id}</div>
                  <div className="mt-1 text-[11px] text-muted">{result.hazard.observation_count} observation(s)</div>
                </div>
                <div className="rounded-lg border border-line bg-surface-soft p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Observation</div>
                  <div className="mt-1 mono text-ink">{result.observation.observation_id}</div>
                  <div className="mt-1 text-[11px] text-muted">
                    {result.observation.match_result === 'new_hazard' ? 'Created hazard' : 'Confirmation only'}
                  </div>
                </div>
                <div className="rounded-lg border border-line bg-surface-soft p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Type</div>
                  <div className="mt-1"><HazardTypeBadge type={result.hazard.hazard_type} /></div>
                  <div className="mt-1 text-[11px] text-muted">Severity: {result.hazard.severity}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={`/driver/hazards?hazard=${result.hazard.hazard_id}`} className="btn btn-primary btn-sm">
                  View on hazard map <ArrowRight size={14} />
                </Link>
                <Link to="/driver/route-planner" className="btn btn-secondary btn-sm">
                  Check route warnings
                </Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetForm}>
                  <RefreshCw size={14} /> New observation
                </button>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-brand/25 bg-brand-soft/60 p-4">
            <div className="flex items-start gap-3">
              <Info size={16} className="mt-0.5 flex-shrink-0 text-brand" />
              <div>
                <div className="text-[12.5px] font-semibold text-ink">Why submit multiple observations?</div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-secondary">
                  Submit the same demo detection again to see an observation being attached to the existing
                  hazard within 60 m. The hazard count stays the same while its observation count increases.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="route-panel">
          <div className="card card-pad">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-brand" />
              <h2 className="card-title">Session telemetry</h2>
              <span className={`badge ml-auto ${sessionRunning ? 'badge-info' : session === 'paused' ? 'badge-pending' : 'badge-neutral'}`}>
                {sessionRunning ? 'Running' : session === 'paused' ? 'Paused' : 'Idle'}
              </span>
            </div>
            <div className="mt-3 space-y-2 text-[11.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Pipeline</span>
                <span className="font-medium text-ink">Simulated detector</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Backend</span>
                <span className="font-medium text-ink">Not connected</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Queue</span>
                <span className="tabular text-ink">
                  {acceptedCount} accepted / {skippedCount} skipped
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Threshold</span>
                <select
                  className="select max-w-[160px] px-2 py-1 text-[10.5px]"
                  aria-label="Minimum detection confidence"
                  value={threshold}
                  onChange={(event) => setPreference('confidenceThreshold', Number(event.target.value))}
                >
                  {CONFIDENCE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Sound alerts</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.soundAlerts}
                  aria-label="Sound alert for accepted detections"
                  className="switch"
                  onClick={() => setPreference('soundAlerts', !preferences.soundAlerts)}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Last detection</span>
                <span className="text-right text-ink">
                  {latest ? new Date(latest.observed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'None yet'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">GPS accuracy</span>
                <span className="text-ink">Approx. {demoDetection.location_accuracy_m} m</span>
              </div>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-surface-soft p-2.5 text-[10px] leading-relaxed text-muted">
              <AlertTriangle size={12} className="mt-0.5 flex-shrink-0 text-warn" />
              Session detection is a browser-side simulation. Confidence, bounding box and frame timing are
              illustrative and must not be treated as model output.
            </div>
          </div>

          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Observation details</h2>
              {mode === 'manual' ? <span className="badge badge-pending">Manual</span> : <SimulatedBadge />}
            </div>

            {mode === 'manual' ? (
              <div className="mt-4 flex flex-col gap-4">
                <div className="field">
                  <label htmlFor="manual-type">Hazard type</label>
                  <select id="manual-type" className="select" value={manualType} onChange={(event) => setManualType(event.target.value)}>
                    {hazardTypes.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="manual-severity">Severity</label>
                  <select id="manual-severity" className="select" value={severity} onChange={(event) => setSeverity(event.target.value)}>
                    {severityLevels.map((level) => (
                      <option key={level.value} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : latest ? (
              <div className="mt-4">
                <div className="rounded-lg border border-line p-3">
                  <div className="flex items-center justify-between">
                    <HazardTypeBadge type={latest.hazard_type} />
                    <span className={`text-[11px] font-semibold tabular ${latestAccepted ? 'text-ok' : 'text-warn'}`}>
                      {Math.round(latest.confidence * 100)}% confidence
                    </span>
                  </div>
                  {!latestAccepted && (
                    <div className="mt-3 rounded-lg bg-warn-soft p-2.5 text-[10.5px] leading-relaxed text-warn-ink">
                      Below the {Math.round(threshold * 100)}% threshold. This detection is kept for review but cannot
                      be submitted. Lower the threshold or select an accepted detection.
                    </div>
                  )}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <div className="text-[9.5px] uppercase tracking-wide text-muted">Class</div>
                      <div className="mt-0.5 font-medium text-ink">{latest.hazard_type}</div>
                    </div>
                    <div>
                      <div className="text-[9.5px] uppercase tracking-wide text-muted">Bounding box</div>
                      <div className="mt-0.5 font-medium text-ink">
                        {preferences.showBoundingBox ? 'x 0.31 / y 0.57' : 'Hidden in Settings'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9.5px] uppercase tracking-wide text-muted">Source</div>
                      <div className="mt-0.5 font-medium text-ink">{sourceName(latest.source)}</div>
                    </div>
                    <div>
                      <div className="text-[9.5px] uppercase tracking-wide text-muted">Frame time</div>
                      <div className="mt-0.5 font-medium text-ink">0.04 s (demo)</div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-[9.5px] uppercase tracking-wide text-muted">Observed</div>
                      <div className="mt-0.5 font-medium text-ink">
                        {new Date(latest.observed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="field mt-4">
                  <label htmlFor="detection-severity">Assessed severity</label>
                  <select id="detection-severity" className="select" value={severity} onChange={(event) => setSeverity(event.target.value)}>
                    {severityLevels.map((level) => (
                      <option key={level.value} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-line-strong bg-surface-soft p-4 text-center">
                <Sparkles size={18} className="mx-auto text-muted" />
                <div className="mt-2 text-[12px] font-medium text-soft">
                  {mode === 'manual'
                    ? 'Choose a hazard type.'
                    : mode === 'upload' && !upload
                      ? 'Choose a video to begin.'
                      : sessionRunning
                        ? 'Waiting for the next simulated detection.'
                        : 'Start a session to populate the queue.'}
                </div>
              </div>
            )}

            <div className="field mt-4">
              <label htmlFor="detection-notes">Observation notes (optional)</label>
              <textarea
                id="detection-notes"
                className="textarea"
                rows={2}
                placeholder="e.g. Left lane, near the median"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                disabled={!preferences.includeNotes}
              />
              {!preferences.includeNotes && (
                <p className="mt-1 text-[10px] leading-relaxed text-warn">
                  Notes are excluded from shared records in Settings. The note is disabled but kept locally
                  until you re-enable sharing.
                </p>
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary mt-4 w-full"
              onClick={handleSubmit}
              disabled={submitting || (mode !== 'manual' && (!latest || !latestAccepted))}
              title={mode !== 'manual' && latest && !latestAccepted ? 'Selected detection is below the confidence threshold' : undefined}
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
              {submitting ? 'Submitting...' : mode === 'manual' ? 'Submit manual report' : 'Submit selected observation'}
            </button>
            <p className="mt-2 text-center text-[10px] text-faint">
              This writes to the local shared demo store.
            </p>
          </div>

          <div className="card card-pad">
            <div className="flex items-center gap-2">
              <Crosshair size={15} className="text-brand" />
              <h2 className="card-title">Device location</h2>
              <span className="badge badge-simulated ml-auto">Simulated</span>
            </div>
            <div className="mt-3 space-y-2 text-[11.5px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">Latitude</span>
                <span className="mono text-ink">{demoDetection.latitude.toFixed(5)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Longitude</span>
                <span className="mono text-ink">{demoDetection.longitude.toFixed(5)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Accuracy</span>
                <span className="text-ink">Approx. {demoDetection.location_accuracy_m} m</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Area</span>
                <span className="text-ink">{demoDetection.nearLabel}</span>
              </div>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-warn-soft p-2.5 text-[10px] leading-relaxed text-warn-ink">
              <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" />
              Location is the approximate device position, not the exact hazard centre. The bounding box is
              not used to calculate GPS coordinates.
            </div>
            {nearbyMatch && (
              <div className="mt-3 rounded-lg border border-line bg-surface-soft p-2.5 text-[10.5px] leading-relaxed text-muted">
                <span className="font-semibold text-soft">Potential nearby match:</span>{' '}
                {nearbyMatch.hazard_id} / {nearbyMatch.location_label}
              </div>
            )}
          </div>

          {preferences.safetyReminders && (
            <div className="card card-pad">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-muted" />
                <h2 className="card-title">Safety note</h2>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Do not operate a camera or phone while driving. Use recorded footage or have a passenger run the
                prototype. This page does not replace driver attention.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


