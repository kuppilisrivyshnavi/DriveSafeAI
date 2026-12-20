import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileVideo,
  Loader2,
  MapPin,
  Radio,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import { HazardTypeBadge, SimulatedBadge } from '../../components/shared/Badges';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { CONFIDENCE_OPTIONS, usePreferences } from '../../app/providers/PreferencesProvider';
import { demoDetection } from '../../data/demoConfig';
import { severityLevels } from '../../data/mockHazards';

const YOLO_API_URL = String(
  import.meta.env.VITE_YOLO_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

const VIDEO_EXTENSIONS = ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.m4v'];
const DEFAULT_IMGSZ = 640;
const DEFAULT_STRIDE = 2;

function isVideoFile(file) {
  if (!file) return false;
  if (file.type && file.type.startsWith('video/')) return true;
  const lower = (file.name || '').toLowerCase();
  return VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function toFullUrl(pathOrUrl) {
  if (!pathOrUrl) return null;
  return pathOrUrl.startsWith('http') ? pathOrUrl : `${YOLO_API_URL}${pathOrUrl}`;
}

export default function LiveDetection() {
  const { user } = useAuth();
  const { observe } = useDemoData();
  const { preferences, setPreference } = usePreferences();

  const [mode, setMode] = useState('stream'); // 'stream' (instant, no download) | 'video' (saved H.264 MP4)
  const [upload, setUpload] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [streamUrl, setStreamUrl] = useState(null);
  const [statusText, setStatusText] = useState(
    'Pick a video file for instant live streaming (no download) or switch to H.264 MP4 export.'
  );
  const [videoStats, setVideoStats] = useState(null);
  const [detection, setDetection] = useState(null);
  const [severity, setSeverity] = useState(demoDetection.severity);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [inputKey, setInputKey] = useState(0);
  const [previewFallbackToOriginal, setPreviewFallbackToOriginal] = useState(false);

  const previewUrlRef = useRef(null);
  const threshold = preferences.confidenceThreshold ?? 0.35;

  const replacePreviewUrl = useCallback((nextUrl) => {
    if (previewUrlRef.current && previewUrlRef.current !== nextUrl) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = nextUrl;
  }, []);

  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    },
    []
  );

  const startLiveStream = useCallback(
    async (file) => {
      setAnalyzing(true);
      setStreamUrl(null);
      setVideoStats(null);
      setDetection(null);
      setSubmittedResult(null);
      setStatusText(`Uploading "${file.name}" for zero-download live stream...`);

      try {
        const formData = new FormData();
        formData.append('file', file);

        const uploadRes = await fetch(`${YOLO_API_URL}/api/detect/stream/upload`, {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          const errBody = await uploadRes.text();
          throw new Error(errBody || `HTTP ${uploadRes.status}`);
        }

        const { stream_id } = await uploadRes.json();
        const params = new URLSearchParams({
          stream_id,
          conf: String(threshold),
          imgsz: String(DEFAULT_IMGSZ),
          vid_stride: String(DEFAULT_STRIDE),
        });
        const nextStreamUrl = `${YOLO_API_URL}/api/detect/stream?${params.toString()}`;

        setStreamUrl(nextStreamUrl);
        setStatusText(
          `Streaming live annotated frames for "${file.name}" (no video file saved or downloaded).`
        );
        toast.success('Live stream started');
      } catch (error) {
        const msg = `Live stream failed: ${error.message}`;
        setStatusText(msg);
        toast.error(msg);
      } finally {
        setAnalyzing(false);
      }
    },
    [threshold]
  );

  const processVideoWithBackend = useCallback(
    async (file) => {
      setAnalyzing(true);
      setStreamUrl(null);
      setVideoStats(null);
      setDetection(null);
      setSubmittedResult(null);
      setPreviewFallbackToOriginal(false);
      setStatusText(
        `Uploading "${file.name}" to ${YOLO_API_URL}/api/detect/video (imgsz=${DEFAULT_IMGSZ}, stride=${DEFAULT_STRIDE}, conf=${threshold})...`
      );

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('conf', String(threshold));
        formData.append('imgsz', String(DEFAULT_IMGSZ));
        formData.append('vid_stride', String(DEFAULT_STRIDE));

        const response = await fetch(`${YOLO_API_URL}/api/detect/video`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(errBody || `HTTP ${response.status}`);
        }

        const data = await response.json();
        const totalFrames = data.processed_frames ?? 0;
        const hazardFrames =
          (data.alert_frames ?? 0) + (data.advisory_only_frames ?? 0);
        const totalBoxes = data.total_detections ?? 0;

        const normalizedStats = {
          ...data,
          total_frames: totalFrames,
          detected_frames: hazardFrames,
          total_boxes: totalBoxes,
        };
        setVideoStats(normalizedStats);

        const chosenPath = data.mp4_url || data.preview_url || data.avi_url;
        const chosenFilename = chosenPath ? chosenPath.split('/').pop() : 'output.mp4';
        const fullVideoUrl = toFullUrl(data.mp4_url || data.preview_url);
        const fullDownloadUrl = chosenFilename
          ? `${YOLO_API_URL}/api/detect/download/${encodeURIComponent(chosenFilename)}`
          : fullVideoUrl;
        const playableInline = Boolean(data.mp4_url) || data.output_codec === 'h264_yuv420p';

        setUpload((prev) =>
          prev
            ? {
                ...prev,
                outputVideoUrl: fullVideoUrl,
                playableInline,
                downloadUrl: fullDownloadUrl,
                outputFilename: chosenFilename,
              }
            : prev
        );

        if (!playableInline) {
          setPreviewFallbackToOriginal(true);
        }

        if (totalBoxes > 0) {
          const topConf =
            typeof data.max_confidence === 'number' && data.max_confidence > 0
              ? data.max_confidence
              : threshold;
          setDetection({
            ...demoDetection,
            id: `det-${Date.now()}`,
            source: 'uploaded_video',
            hazard_type: 'pothole',
            confidence: Number(topConf.toFixed(2)),
            observed_at: new Date().toISOString(),
          });
        }

        setStatusText(
          `Done: ${totalFrames} frames, ${hazardFrames} hazard frames, ${totalBoxes} boxes. File: ${chosenFilename}`
        );
        toast.success(`Generated ${chosenFilename}`);
      } catch (error) {
        const msg = `Upload/detection failed: ${error.message}`;
        setStatusText(msg);
        toast.error(msg);
      } finally {
        setAnalyzing(false);
      }
    },
    [threshold]
  );

  const runSelectedMode = useCallback(
    async (file, targetMode) => {
      if (targetMode === 'stream') {
        await startLiveStream(file);
      } else {
        await processVideoWithBackend(file);
      }
    },
    [processVideoWithBackend, startLiveStream]
  );

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setStatusText('No file selected from dialog.');
      return;
    }

    if (!isVideoFile(file)) {
      const msg = `"${file.name}" is not a video file (.mp4, .avi, .mov, .mkv, .webm, .m4v).`;
      setStatusText(msg);
      toast.error(msg);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    replacePreviewUrl(previewUrl);
    setPreviewFallbackToOriginal(false);
    setUpload({
      file,
      name: file.name,
      sizeMB: (file.size / (1024 * 1024)).toFixed(1),
      previewUrl,
      outputVideoUrl: null,
      playableInline: false,
      downloadUrl: null,
      outputFilename: null,
    });

    await runSelectedMode(file, mode);
  };

  const handleModeSwitch = async (nextMode) => {
    setMode(nextMode);
    setStreamUrl(null);
    if (upload?.file && !analyzing) {
      await runSelectedMode(upload.file, nextMode);
    }
  };

  const clearVideo = () => {
    replacePreviewUrl(null);
    setUpload(null);
    setStreamUrl(null);
    setVideoStats(null);
    setDetection(null);
    setSubmittedResult(null);
    setPreviewFallbackToOriginal(false);
    setInputKey((k) => k + 1);
    setStatusText(
      'Pick a video file for instant live streaming (no download) or switch to H.264 MP4 export.'
    );
  };

  const handleSubmitObservation = () => {
    if (!detection) return;
    setSubmitting(true);
    try {
      const outcome = observe(
        {
          ...detection,
          severity,
          source: 'uploaded_video',
          notes: notes.trim(),
        },
        { email: user?.email, name: user?.name }
      );
      setSubmittedResult(outcome);
      toast.success(`Saved observation for ${outcome.hazard.hazard_id}.`);
    } catch {
      toast.error('Could not save observation.');
    } finally {
      setSubmitting(false);
    }
  };

  const canPlayOutputInline =
    !analyzing &&
    Boolean(upload?.outputVideoUrl) &&
    upload?.playableInline &&
    !previewFallbackToOriginal;

  const activeVideoSrc = canPlayOutputInline
    ? upload.outputVideoUrl
    : upload?.previewUrl || null;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Live Detection - DriveSafeAI FastAPI Inference"
        title="Road Hazard Video Detection"
        description="Stream annotated frames live with zero download, or export a browser-playable H.264 MP4."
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
          <div className="card card-pad">
            <div className="card-head">
              <div>
                <h2 className="card-title">Video Stream & Export</h2>
                <p className="section-note">
                  Backend: {YOLO_API_URL} (
                  {mode === 'stream' ? '/api/detect/stream' : '/api/detect/video'})
                </p>
              </div>
              <SimulatedBadge>YOLO Backend</SimulatedBadge>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn btn-sm ${mode === 'stream' ? 'btn-primary' : 'btn-secondary'}`}
                disabled={analyzing}
                onClick={() => handleModeSwitch('stream')}
              >
                <Radio size={14} /> Instant Live Stream (No Download)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'video' ? 'btn-primary' : 'btn-secondary'}`}
                disabled={analyzing}
                onClick={() => handleModeSwitch('video')}
              >
                <FileVideo size={14} /> Render & Download MP4
              </button>
            </div>

            <div className="mt-3 rounded-lg border border-line bg-surface-soft p-3">
              <label htmlFor="video-file-picker" className="mb-2 block text-[12px] font-semibold text-ink">
                Select Video File
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  key={inputKey}
                  id="video-file-picker"
                  type="file"
                  accept="video/*,.mp4,.avi,.mov,.mkv,.webm,.m4v"
                  disabled={analyzing}
                  onChange={handleFileChange}
                  className="block text-[12px] text-ink"
                />
                {upload && !analyzing && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={clearVideo}>
                    <Trash2 size={14} /> Clear
                  </button>
                )}
              </div>
            </div>

            {analyzing && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-surface-soft px-3 py-2.5 text-[12px] font-medium text-ink">
                <Loader2 size={16} className="animate-spin" />
                <span>{statusText}</span>
              </div>
            )}

            {!analyzing && (
              <div className="mt-3 rounded-lg border border-line bg-surface-soft px-3 py-2.5 text-[12px] text-ink">
                {statusText}
              </div>
            )}

            {videoStats && !analyzing && videoStats.total_boxes === 0 && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-[12px] text-ink">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-400" />
                <span>
                  0 potholes detected at <strong>{Math.round(threshold * 100)}%</strong> confidence.
                  Lower the confidence threshold to <strong>22%–35%</strong> and re-run.
                </span>
              </div>
            )}

            {mode === 'video' && upload?.downloadUrl && !analyzing && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={upload.downloadUrl}
                  download={upload.outputFilename || 'preview.mp4'}
                  className="btn btn-primary"
                >
                  <Download size={16} /> Download {upload.outputFilename || 'output.mp4'}
                </a>
                {!canPlayOutputInline && (
                  <span className="text-[11px] text-muted">
                    Showing original video inline; use the download button above for the saved file.
                  </span>
                )}
              </div>
            )}

            {upload && (
              <div className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                <FileVideo size={14} />
                <span className="truncate font-medium text-ink">{upload.name}</span>
                <span>({upload.sizeMB} MB)</span>
              </div>
            )}

            {videoStats && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-line bg-surface-soft p-2.5">
                  <div className="text-[10px] uppercase tracking-wide text-muted">Total Frames</div>
                  <div className="mt-0.5 text-[15px] font-semibold text-ink">
                    {videoStats.total_frames}
                  </div>
                </div>
                <div className="rounded-lg border border-line bg-surface-soft p-2.5">
                  <div className="text-[10px] uppercase tracking-wide text-muted">Hazard Frames</div>
                  <div className="mt-0.5 text-[15px] font-semibold text-ink">
                    {videoStats.detected_frames}
                  </div>
                </div>
                <div className="rounded-lg border border-line bg-surface-soft p-2.5">
                  <div className="text-[10px] uppercase tracking-wide text-muted">Boxes Detected</div>
                  <div className="mt-0.5 text-[15px] font-semibold text-ink">
                    {videoStats.total_boxes}
                  </div>
                </div>
              </div>
            )}

            <div className="video-stage mt-4">
              {mode === 'stream' && streamUrl ? (
                <img
                  src={streamUrl}
                  alt="Live annotated hazard stream"
                  className="h-full w-full object-contain"
                />
              ) : activeVideoSrc ? (
                <video
                  key={activeVideoSrc}
                  src={activeVideoSrc}
                  controls
                  autoPlay={canPlayOutputInline}
                  muted
                  playsInline
                  onError={() => {
                    if (upload?.outputVideoUrl && !previewFallbackToOriginal) {
                      setPreviewFallbackToOriginal(true);
                    }
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center px-8 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-white">
                    <FileVideo size={22} />
                  </span>
                  <div className="mt-3 text-[14px] font-semibold text-white">
                    Waiting for video file
                  </div>
                  <p className="mt-1 max-w-[360px] text-[11.5px] leading-relaxed text-[#9db2c6]">
                    Select a video file above to start live streaming or render an H.264 MP4.
                  </p>
                </div>
              )}
            </div>
          </div>

          {submittedResult && (
            <div className="card card-pad">
              <div className="flex items-center gap-2 text-ok">
                <CheckCircle2 size={18} />
                <h3 className="text-[14px] font-semibold text-ink">
                  Observation recorded: {submittedResult.hazard.hazard_id}
                </h3>
              </div>
              <p className="mt-1 text-[12px] text-secondary">
                Observation ID:{' '}
                <span className="mono">{submittedResult.observation.observation_id}</span>
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad">
            <div className="card-head">
              <div>
                <h2 className="card-title">Model Settings & Save</h2>
                <p className="section-note">Confidence threshold used for YOLO inference.</p>
              </div>
            </div>

            <div className="space-y-3 text-[12px]">
              <div className="field">
                <label htmlFor="conf-threshold">Confidence Threshold</label>
                <select
                  id="conf-threshold"
                  className="select"
                  value={threshold}
                  onChange={(e) => setPreference('confidenceThreshold', Number(e.target.value))}
                >
                  {CONFIDENCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="severity-level">Severity</label>
                <select
                  id="severity-level"
                  className="select"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                >
                  {severityLevels.map((lvl) => (
                    <option key={lvl.value} value={lvl.value}>
                      {lvl.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="notes-input">Notes (optional)</label>
                <input
                  id="notes-input"
                  type="text"
                  className="input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Road stretch or observation note"
                />
              </div>
            </div>

            {detection && (
              <div className="mt-3 rounded-lg border border-line bg-surface-soft p-3 text-[12px]">
                <div className="flex items-center justify-between">
                  <HazardTypeBadge type={detection.hazard_type} />
                  <span className="mono font-semibold">
                    {Math.round(detection.confidence * 100)}%
                  </span>
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end border-t border-line pt-3">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!detection || submitting}
                onClick={handleSubmitObservation}
              >
                {submitting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <ShieldCheck size={15} />
                )}
                Save Observation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}