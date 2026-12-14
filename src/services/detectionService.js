import { createObservation } from './hazardService';
import { mockHazards } from '../data/mockHazards';

export const cameraSources = [
  { value: 'webcam', label: 'Laptop Webcam', icon: 'camera' },
  { value: 'upload', label: 'Upload Video', icon: 'upload' },
  { value: 'demo', label: 'Demo Simulation', icon: 'play' },
];

export const hazardClassifications = [
  { value: 'pothole', label: 'Pothole', description: 'Depressed area in pavement' },
  { value: 'longitudinal_crack', label: 'Longitudinal Crack', description: 'Straight crack parallel to traffic' },
  { value: 'transverse_crack', label: 'Transverse Crack', description: 'Straight crack across traffic' },
  { value: 'alligator_crack', label: 'Alligator Crack', description: 'Polyline crack pattern' },
];

class DetectionService {
  constructor() {
    this.isDetecting = false;
    this.cameraStream = null;
    this.videoElement = null;
    this.detections = [];
    this.sessionId = null;
    this.startTime = null;
  }

  async initializeCamera(source) {
    if (source === 'webcam') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        this.cameraStream = stream;
        return { success: true, stream };
      } catch (error) {
        return { success: false, error: 'Camera permission denied or unavailable' };
      }
    }
    if (source === 'upload') {
      return { success: true, mock: true };
    }
    if (source === 'demo') {
      return { success: true, demo: true };
    }
    return { success: false, error: 'Unknown source' };
  }

  async startDetection(source = 'webcam') {
    this.isDetecting = true;
    this.sessionId = `sess-${Date.now()}`;
    this.startTime = Date.now();
    this.detections = [];

    if (source === 'demo') {
      await this.startDemoDetection();
    }

    return { success: true, sessionId: this.sessionId };
  }

  async stopDetection() {
    this.isDetecting = false;
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(track => track.stop());
      this.cameraStream = null;
    }
    return { success: true };
  }

  async startDemoDetection() {
    const demoHazards = mockHazards.slice(0, 3);
    let detectionIndex = 0;

    const interval = setInterval(() => {
      if (!this.isDetecting || detectionIndex >= demoHazards.length * 2) {
        clearInterval(interval);
        return;
      }

      const hazard = demoHazards[detectionIndex % demoHazards.length];
      const detection = {
        id: `det-${Date.now()}-${Math.random()}`,
        hazard_type: hazard.hazard_type,
        confidence: (hazard.confidence * 0.9 + Math.random() * 0.2).toFixed(2),
        bounding_box: [
          100 + Math.random() * 200,
          80 + Math.random() * 150,
          300 + Math.random() * 200,
          250 + Math.random() * 150,
        ],
        latitude: hazard.latitude + (Math.random() - 0.5) * 0.01,
        longitude: hazard.longitude + (Math.random() - 0.5) * 0.01,
        location_accuracy_m: 10 + Math.random() * 20,
        observed_at: new Date().toISOString(),
        sync_status: 'pending',
        match_result: 'pending_review',
        hazard_id: hazard.hazard_id,
        synced: false,
      };

      this.detections.push(detection);
      this.onDetection?.(detection);
      detectionIndex++;
    }, 3000);

    return interval;
  }

  async processFrame(frame, cameraPosition = null) {
    if (!this.isDetecting) {
      return { success: false, error: 'Detection not active' };
    }

    const detections = await this.runInference(frame);

    const enrichedDetections = detections.map(d => ({
      ...d,
      timestamp: Date.now(),
      position: cameraPosition,
    }));

    this.detections.push(...enrichedDetections);
    this.onDetectionsUpdate?.(this.detections);

    return { success: true, detections: enrichedDetections };
  }

  async runInference(frame) {
    if (this.demoMode) {
      const demoDetections = [];
      const types = ['pothole', 'longitudinal_crack', 'transverse_crack', 'alligator_crack'];
      const type = types[Math.floor(Math.random() * types.length)];

      if (Math.random() > 0.7) {
        demoDetections.push({
          id: `det-${Date.now()}`,
          hazard_type: type,
          confidence: 0.85 + Math.random() * 0.15,
          bounding_box: [100, 80, 300, 250],
        });
      }

      return demoDetections;
    }

    return [];
  }

  async submitObservations(detections, position = null) {
    const submitted = [];
    const failed = [];

    for (const detection of detections) {
      try {
        const obs = {
          hazard_type: detection.hazard_type,
          confidence: detection.confidence,
          bounding_box: detection.bounding_box,
          latitude: position?.latitude || detection.latitude,
          longitude: position?.longitude || detection.longitude,
          location_accuracy_m: position?.accuracy || detection.location_accuracy_m,
          observed_at: detection.observed_at || new Date().toISOString(),
          source: position ? 'camera' : 'demo',
          severity: detection.severity || 'medium',
        };

        const result = await createObservation(obs);
        if (result.ok) {
          detection.sync_status = 'synced';
          detection.hazard_id = result.data.hazard_id;
          detection.match_result = result.data.match_result;
          detection.synced = true;
          submitted.push({ ...detection, ...obs });
        } else {
          detection.sync_status = 'failed';
          failed.push(detection);
        }
      } catch (error) {
        detection.sync_status = 'failed';
        failed.push(detection);
      }
    }

    this.onSubmissionsComplete?.(submitted, failed);
    return { submitted, failed };
  }

  getSessionMetrics(sessionId) {
    const session = this.sessions?.find(s => s.id === sessionId);
    return session?.metrics || null;
  }

  setCallbacks({
    onDetection,
    onDetectionsUpdate,
    onSubmissionsComplete,
  }) {
    this.onDetection = onDetection;
    this.onDetectionsUpdate = onDetectionsUpdate;
    this.onSubmissionsComplete = onSubmissionsComplete;
  }

  getState() {
    return {
      isDetecting: this.isDetecting,
      detections: this.detections,
      session: this.sessionId,
      startTime: this.startTime,
      elapsed: this.startTime && this.isDetecting ? Date.now() - this.startTime : 0,
    };
  }
}

export default new DetectionService();