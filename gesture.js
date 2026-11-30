/**
 * GOKUL LABS — Experimental Gesture Navigation Engine
 * Zero camera access without explicit user consent.
 * 100% client-side MediaPipe Hands in browser memory.
 * Instant hardware killswitch stops all camera tracks on ESC or STOP.
 */
(function () {
  'use strict';

  let activeStream = null;
  let handsModel = null;
  let isTracking = false;
  let lastPinchState = false;
  let lastSwipeTime = 0;
  let prevWristX = null;
  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let targetCursorX = cursorX;
  let targetCursorY = cursorY;
  let animFrameId = null;

  // DOM Elements
  let consentOverlay = null;
  let hudElement = null;
  let virtualCursor = null;
  let hudCanvas = null;
  let hudCanvasCtx = null;
  let hudReadoutText = null;
  let videoEl = null;

  // 1. Build Consent Dialog
  function createConsentModalDOM() {
    if (consentOverlay) return;

    consentOverlay = document.createElement('div');
    consentOverlay.id = 'gesture-consent-overlay';
    consentOverlay.className = 'gesture-consent-overlay';
    consentOverlay.setAttribute('role', 'dialog');
    consentOverlay.setAttribute('aria-modal', 'true');
    consentOverlay.setAttribute('aria-label', 'Experimental Gesture Control Consent');

    consentOverlay.innerHTML = `
      <div class="gesture-consent-card">
        <div class="gesture-badge">
          <span class="gesture-badge-dot"></span>
          <span>EXPERIMENTAL LAB FEATURE</span>
        </div>
        <h3 class="gesture-modal-title">Enable Hand Gesture Navigation</h3>
        <p style="font-size: 13.5px; color: #cbd5e1; line-height: 1.6;">
          Navigate GOKUL LABS in 3D spatial space using hand tracking powered by client-side computer vision (MediaPipe Hands).
        </p>

        <div class="gesture-privacy-list">
          <div class="gesture-privacy-item">
            <span class="gesture-check-icon">✓</span>
            <div><strong>100% Local Frame Processing:</strong> Camera frames are processed strictly in your local browser memory via WebAssembly. Zero video or imagery is uploaded to any server.</div>
          </div>
          <div class="gesture-privacy-item">
            <span class="gesture-check-icon">✓</span>
            <div><strong>On-Demand Model Download:</strong> Open-source MediaPipe model assets are fetched securely from Google/jsDelivr CDN only upon your consent.</div>
          </div>
          <div class="gesture-privacy-item">
            <span class="gesture-check-icon">✓</span>
            <div><strong>Hardware Indicator Active:</strong> Your device physical camera LED will illuminate while tracking is running.</div>
          </div>
          <div class="gesture-privacy-item">
            <span class="gesture-check-icon">✓</span>
            <div><strong>Instant Hardware Killswitch:</strong> Press <kbd style="background:#0a1106; border:1px solid #a3e635; padding:1px 4px; border-radius:3px; color:#bef264;">ESC</kbd>, click <strong>STOP CAMERA</strong>, or switch tabs to immediately terminate all camera hardware tracks.</div>
          </div>
        </div>

        <div class="gesture-modal-actions">
          <button type="button" class="btn-gesture-cancel" id="gesture-btn-cancel">CANCEL</button>
          <button type="button" class="btn-gesture-enable" id="gesture-btn-enable">ENABLE GESTURE CONTROL</button>
        </div>
      </div>
    `;

    document.body.appendChild(consentOverlay);

    // Event listeners
    document.getElementById('gesture-btn-cancel').addEventListener('click', closeConsentModal);
    document.getElementById('gesture-btn-enable').addEventListener('click', () => {
      closeConsentModal();
      startGestureControl();
    });

    consentOverlay.addEventListener('click', (e) => {
      if (e.target === consentOverlay) closeConsentModal();
    });
  }

  // 2. Build Active Floating HUD & Virtual Cursor
  function createHUDDOM() {
    if (hudElement) return;

    hudElement = document.createElement('div');
    hudElement.id = 'gesture-hud';
    hudElement.className = 'gesture-hud';
    hudElement.setAttribute('aria-label', 'Active Gesture Navigation Status');

    hudElement.innerHTML = `
      <div class="gesture-hud-topbar">
        <span class="gesture-hud-status">
          <span class="hud-pulse-dot"></span>
          <span>CAM ACTIVE (LOCAL)</span>
        </span>
      </div>
      <div class="gesture-hud-viewport">
        <video id="gesture-video" class="gesture-hud-video" playsinline muted autoplay></video>
        <canvas id="gesture-canvas" class="gesture-hud-canvas" width="220" height="120"></canvas>
      </div>
      <div class="gesture-hud-readout">
        <span>DETECTED:</span>
        <span class="gesture-hud-detected" id="gesture-readout-text">INITIALIZING...</span>
      </div>
      <button type="button" class="gesture-hud-stop-btn" id="gesture-stop-btn" title="Instantly kill camera tracks (ESC)">
        <span>🛑 STOP CAMERA (ESC)</span>
      </button>
    `;

    document.body.appendChild(hudElement);

    virtualCursor = document.createElement('div');
    virtualCursor.id = 'gesture-virtual-cursor';
    virtualCursor.className = 'gesture-virtual-cursor';
    document.body.appendChild(virtualCursor);

    videoEl = document.getElementById('gesture-video');
    hudCanvas = document.getElementById('gesture-canvas');
    hudCanvasCtx = hudCanvas.getContext('2d');
    hudReadoutText = document.getElementById('gesture-readout-text');

    document.getElementById('gesture-stop-btn').addEventListener('click', stopGestureControl);
  }

  function openConsentModal() {
    createConsentModalDOM();
    consentOverlay.classList.add('is-open');
    if (window.GokulAudio) window.GokulAudio.play('click');
  }

  function closeConsentModal() {
    if (consentOverlay) consentOverlay.classList.remove('is-open');
  }

  // 3. Dynamic MediaPipe Library Loader
  async function loadMediaPipeHands() {
    if (window.Hands) return true;

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve(true);
      script.onerror = () => reject(new Error('Failed to load MediaPipe Hands library.'));
      document.head.appendChild(script);
    });
  }

  // 4. Start Gesture Control Lifecycle
  async function startGestureControl() {
    if (isTracking || activeStream) {
      stopGestureControl();
    }
    createHUDDOM();
    hudElement.classList.add('is-active');
    if (hudReadoutText) hudReadoutText.textContent = 'CONNECTING CAMERA...';

    try {
      // 1. Request hardware camera access
      activeStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 320 },
          height: { ideal: 240 },
          facingMode: 'user'
        },
        audio: false
      });

      videoEl.srcObject = activeStream;
      await videoEl.play();

      if (window.GokulAudio) window.GokulAudio.play('gesture');

      // 2. Load MediaPipe Hands
      if (hudReadoutText) hudReadoutText.textContent = 'LOADING AI MODEL...';
      await loadMediaPipeHands();

      // 3. Initialize Model
      handsModel = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      handsModel.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      handsModel.onResults(onHandResults);

      isTracking = true;
      if (hudReadoutText) hudReadoutText.textContent = 'TRACKING ACTIVE';

      // Start processing loop
      processVideoFrame();
      animateVirtualCursor();

    } catch (err) {
      console.warn('Gesture navigation start error:', err);
      if (hudReadoutText) hudReadoutText.textContent = 'CAMERA UNAVAILABLE';
      setTimeout(stopGestureControl, 2200);
    }
  }

  // Frame processing loop
  async function processVideoFrame() {
    if (!isTracking || !handsModel || !videoEl || videoEl.paused || videoEl.ended) return;

    try {
      await handsModel.send({ image: videoEl });
    } catch (_) {}

    if (isTracking) {
      requestAnimationFrame(processVideoFrame);
    }
  }

  // Smooth virtual cursor animation loop
  function animateVirtualCursor() {
    if (!isTracking) return;

    cursorX += (targetCursorX - cursorX) * 0.25;
    cursorY += (targetCursorY - cursorY) * 0.25;

    if (virtualCursor) {
      virtualCursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
    }

    animFrameId = requestAnimationFrame(animateVirtualCursor);
  }

  // 5. Hand Landmark Interpretation
  function onHandResults(results) {
    if (!hudCanvasCtx || !isTracking) return;

    // Clear mini preview canvas
    hudCanvasCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);

    // Draw video feed mirrored
    hudCanvasCtx.drawImage(results.image, 0, 0, hudCanvas.width, hudCanvas.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];

      // Draw skeleton joints on HUD
      drawMiniSkeleton(hudCanvasCtx, landmarks, hudCanvas.width, hudCanvas.height);

      // Landmark 8: Index Finger Tip (Target coordinate)
      const indexTip = landmarks[8];
      const thumbTip = landmarks[4];
      const wrist = landmarks[0];

      // Coordinate mapping (Mirrored X coordinate)
      const normX = 1 - indexTip.x;
      const normY = indexTip.y;

      targetCursorX = normX * window.innerWidth;
      targetCursorY = normY * window.innerHeight;

      // Interaction 1: Pinch to Click (Distance between Index Tip and Thumb Tip)
      const pinchDist = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
      const isPinching = pinchDist < 0.07;

      if (virtualCursor) {
        virtualCursor.classList.toggle('is-pinching', isPinching);
      }

      if (isPinching && !lastPinchState) {
        // Trigger click at cursor position
        if (hudReadoutText) hudReadoutText.textContent = 'PINCH (CLICK)';
        triggerClickAt(cursorX, cursorY);
        if (window.GokulAudio) window.GokulAudio.play('click');
      }
      lastPinchState = isPinching;

      // Interaction 2: Closed Fist (Reset 3D Scene View)
      const isFist = checkFist(landmarks);
      if (isFist) {
        if (hudReadoutText) hudReadoutText.textContent = 'FIST (RESET 3D)';
        if (window.gokulArtifactInstallation) {
          window.gokulArtifactInstallation.resetView();
        }
      }

      // Interaction 3: Horizontal Swipe (Cycle 3D Mode)
      const now = Date.now();
      if (prevWristX !== null && now - lastSwipeTime > 750) {
        const deltaX = (1 - wrist.x) - prevWristX;
        if (Math.abs(deltaX) > 0.18) {
          lastSwipeTime = now;
          if (hudReadoutText) hudReadoutText.textContent = deltaX > 0 ? 'SWIPE RIGHT' : 'SWIPE LEFT';
          cycleNext3DMode();
        }
      }
      prevWristX = 1 - wrist.x;

      if (!isPinching && !isFist && hudReadoutText && hudReadoutText.textContent.includes('CLICK')) {
        hudReadoutText.textContent = 'OPEN PALM';
      }
    } else {
      if (hudReadoutText) hudReadoutText.textContent = 'SEARCHING FOR HAND...';
      prevWristX = null;
    }
  }

  function checkFist(landmarks) {
    const wrist = landmarks[0];
    const tips = [8, 12, 16, 20];
    const avgDist = tips.reduce((acc, tipIdx) => {
      const tip = landmarks[tipIdx];
      return acc + Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
    }, 0) / tips.length;
    return avgDist < 0.28;
  }

  function cycleNext3DMode() {
    if (!window.gokulArtifactInstallation) return;
    const modes = ['harmonic', 'core', 'neural', 'orbit'];
    const current = window.gokulArtifactInstallation.getMode();
    const nextIdx = (modes.indexOf(current) + 1) % modes.length;
    const nextMode = modes[nextIdx];
    window.gokulArtifactInstallation.setMode(nextMode);
    if (window.GokulAudio) window.GokulAudio.play('mode');
  }

  function triggerClickAt(x, y) {
    // Hide virtual cursor momentarily so elementFromPoint picks actual underlying UI element
    if (virtualCursor) virtualCursor.style.display = 'none';
    const target = document.elementFromPoint(x, y);
    if (virtualCursor) virtualCursor.style.display = '';

    if (target) {
      const clickable = target.closest('a, button, .mode-chip, .project-card, .term-chip');
      if (clickable) clickable.click();
    }
  }

  function drawMiniSkeleton(ctx, landmarks, w, h) {
    ctx.fillStyle = '#a3e635';
    ctx.strokeStyle = 'rgba(163, 230, 53, 0.6)';
    ctx.lineWidth = 1.5;

    // Draw joints
    for (let i = 0; i < landmarks.length; i++) {
      const pt = landmarks[i];
      const px = pt.x * w;
      const py = pt.y * h;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Instant Hardware Killswitch
  function stopGestureControl() {
    isTracking = false;

    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    if (videoEl) {
      try {
        videoEl.pause();
        videoEl.srcObject = null;
      } catch (_) {}
    }

    // Hardware tracks release immediately
    if (activeStream) {
      activeStream.getTracks().forEach((track) => {
        track.stop();
      });
      activeStream = null;
    }

    if (handsModel) {
      try { handsModel.close(); } catch (_) {}
      handsModel = null;
    }

    if (hudElement) hudElement.classList.remove('is-active');
    if (virtualCursor) virtualCursor.style.transform = 'translate(-100px, -100px)';
  }

  // Keyboard shortcut: ESC stops camera immediately
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isTracking) {
        e.preventDefault();
        stopGestureControl();
      } else if (consentOverlay && consentOverlay.classList.contains('is-open')) {
        closeConsentModal();
      }
    }
  });

  // Background tab & pagehide killswitches (kill camera when user switches tabs or navigates away)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isTracking) {
      stopGestureControl();
    }
  });

  window.addEventListener('pagehide', () => {
    if (isTracking) {
      stopGestureControl();
    }
  });

  // Wire Triggers
  function initGestureTriggers() {
    createConsentModalDOM();

    const triggerBtn = document.getElementById('gesture-trigger-btn');
    if (triggerBtn) triggerBtn.addEventListener('click', openConsentModal);

    const mBtn = document.getElementById('m-btn-gesture');
    if (mBtn) {
      mBtn.addEventListener('click', () => {
        if (window.closeMobileMenu) window.closeMobileMenu();
        openConsentModal();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGestureTriggers);
  } else {
    initGestureTriggers();
  }

  // Public API
  window.openGestureConsent = openConsentModal;
  window.startGestureControl = startGestureControl;
  window.stopGestureControl = stopGestureControl;
  window.isGestureActive = () => isTracking;
})();
