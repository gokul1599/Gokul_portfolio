/**
 * GOKUL LABS — Hand Gesture Navigation Engine
 * Zero camera access without explicit user consent.
 * 100% client-side MediaPipe Hands in browser memory.
 * Instant hardware killswitch stops all camera tracks on ESC, STOP, or tab hide.
 */
(function () {
  'use strict';

  const SWIPE_MIN_DISPLACEMENT = 0.16;
  const SWIPE_WINDOW_MS = 600;
  const SWIPE_MIN_WINDOW_MS = 120;
  const SWIPE_COOLDOWN_MS = 900;
  const PINCH_START_RATIO = 0.36;
  const PINCH_RELEASE_RATIO = 0.52;
  const PINCH_COOLDOWN_MS = 450;
  const SCROLL_DEAD_ZONE = 0.012;
  const SCROLL_SENSITIVITY = 1850;
  const SCROLL_SMOOTHING = 0.38;
  const MODE_SWITCH_NEUTRAL_FRAMES = 2;

  let activeStream = null;
  let handsModel = null;
  let isTracking = false;
  let isSendingFrame = false;
  let gestureMode = 'idle'; // 'idle' | 'pointer' | 'pinch' | 'scroll' | 'swipe'
  let isPinchingState = false;
  let lastClickTime = 0;
  let lastSwipeTime = 0;
  let awaitingSwipeNeutral = false;
  let neutralFrames = 0;
  let lastWristX = null;
  let wristHistory = [];

  // Two-finger scroll state
  let scrollAnchorY = null;
  let pendingScrollPx = 0;
  let scrollRafId = null;
  let lastScrollDirection = null; // 'down' | 'up' | null
  let scrollExitNeutralFrames = 0;

  let hasHand = false;
  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let targetCursorX = cursorX;
  let targetCursorY = cursorY;
  let cursorRafId = null;
  let frameLoopId = null;
  let frameLoopType = null; // 'rvfc' | 'raf'

  // DOM Elements
  let consentOverlay = null;
  let hudElement = null;
  let virtualCursor = null;
  let hudCanvas = null;
  let hudCanvasCtx = null;
  let hudTopStatus = null;
  let hudReadoutText = null;
  let hudScrollIndicator = null;
  let hudErrorBox = null;
  let hudRetryBtn = null;
  let videoEl = null;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function setHudStatus(topLabel, readoutLabel, isError = false) {
    if (hudTopStatus && topLabel) hudTopStatus.textContent = topLabel;
    if (hudReadoutText && readoutLabel) hudReadoutText.textContent = readoutLabel;
    if (hudElement) hudElement.classList.toggle('has-error', Boolean(isError));
  }

  function showHudError(message) {
    if (hudErrorBox) {
      hudErrorBox.textContent = message;
      hudErrorBox.style.display = 'block';
    }
    if (hudRetryBtn) hudRetryBtn.style.display = 'inline-flex';
  }

  function clearHudError() {
    if (hudErrorBox) {
      hudErrorBox.textContent = '';
      hudErrorBox.style.display = 'none';
    }
    if (hudRetryBtn) hudRetryBtn.style.display = 'none';
  }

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
          Navigate the GOKUL LABS project carousel and links using client-side computer vision (MediaPipe Hands).
        </p>

        <div class="gesture-privacy-list">
          <div class="gesture-privacy-item">
            <span class="gesture-check-icon">✓</span>
            <div><strong>100% Local Frame Processing:</strong> Camera frames are processed strictly in your browser memory. Zero video or imagery is uploaded.</div>
          </div>
          <div class="gesture-privacy-item">
            <span class="gesture-check-icon">✓</span>
            <div><strong>Supported Gestures:</strong> Point index finger to move cursor · Pinch thumb + index to click · Hold 2 fingers (index + middle) to scroll · Swipe left/right to browse projects.</div>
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
          <span id="gesture-top-status">CAMERA PERMISSION REQUIRED</span>
        </span>
      </div>
      <div class="gesture-hud-viewport">
        <video id="gesture-video" class="gesture-hud-video" playsinline muted autoplay></video>
        <canvas id="gesture-canvas" class="gesture-hud-canvas" width="220" height="120"></canvas>
        <div class="gesture-scroll-indicator" id="gesture-scroll-indicator" style="display:none;">↕ SCROLL MODE ACTIVE</div>
      </div>
      <div class="gesture-hud-readout">
        <span>STATUS:</span>
        <span class="gesture-hud-detected" id="gesture-readout-text">CAMERA PERMISSION REQUIRED</span>
      </div>
      <div class="gesture-hud-hint">
        Point: Cursor · Pinch: Click · 2 Fingers: Scroll · Swipe: Carousel
      </div>
      <div class="gesture-hud-error" id="gesture-hud-error" style="display:none;"></div>
      <div class="gesture-hud-actions">
        <button type="button" class="gesture-hud-retry-btn" id="gesture-retry-btn" style="display:none;">RETRY</button>
        <button type="button" class="gesture-hud-stop-btn" id="gesture-stop-btn" title="Instantly kill camera tracks (ESC)">
          <span>STOP CAMERA (ESC)</span>
        </button>
      </div>
    `;

    document.body.appendChild(hudElement);

    virtualCursor = document.createElement('div');
    virtualCursor.id = 'gesture-virtual-cursor';
    virtualCursor.className = 'gesture-virtual-cursor';
    document.body.appendChild(virtualCursor);

    videoEl = document.getElementById('gesture-video');
    hudCanvas = document.getElementById('gesture-canvas');
    hudCanvasCtx = hudCanvas.getContext('2d');
    hudTopStatus = document.getElementById('gesture-top-status');
    hudReadoutText = document.getElementById('gesture-readout-text');
    hudScrollIndicator = document.getElementById('gesture-scroll-indicator');
    hudErrorBox = document.getElementById('gesture-hud-error');
    hudRetryBtn = document.getElementById('gesture-retry-btn');

    document.getElementById('gesture-stop-btn').addEventListener('click', stopGestureControl);
    hudRetryBtn.addEventListener('click', startGestureControl);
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
      script.onload = () => {
        if (window.Hands) resolve(true);
        else reject(new Error('MediaPipe Hands global unavailable after load.'));
      };
      script.onerror = () => reject(new Error('Failed to load MediaPipe Hands library.'));
      document.head.appendChild(script);
    });
  }

  function stopTracksAndLoops() {
    isTracking = false;
    isSendingFrame = false;
    hasHand = false;
    gestureMode = 'idle';
    isPinchingState = false;
    wristHistory = [];
    lastWristX = null;
    awaitingSwipeNeutral = false;
    neutralFrames = 0;
    scrollAnchorY = null;
    pendingScrollPx = 0;
    lastScrollDirection = null;
    scrollExitNeutralFrames = 0;

    if (scrollRafId) {
      cancelAnimationFrame(scrollRafId);
      scrollRafId = null;
    }

    if (hudScrollIndicator) {
      hudScrollIndicator.style.display = 'none';
    }

    if (cursorRafId) {
      cancelAnimationFrame(cursorRafId);
      cursorRafId = null;
    }

    if (frameLoopId) {
      if (frameLoopType === 'rvfc' && videoEl && typeof videoEl.cancelVideoFrameCallback === 'function') {
        try { videoEl.cancelVideoFrameCallback(frameLoopId); } catch (_) {}
      } else {
        cancelAnimationFrame(frameLoopId);
      }
      frameLoopId = null;
      frameLoopType = null;
    }

    if (videoEl) {
      try {
        videoEl.pause();
        videoEl.srcObject = null;
      } catch (_) {}
    }

    if (activeStream) {
      activeStream.getTracks().forEach((track) => {
        try { track.stop(); } catch (_) {}
      });
      activeStream = null;
    }

    if (handsModel) {
      try { handsModel.close(); } catch (_) {}
      handsModel = null;
    }

    if (virtualCursor) {
      virtualCursor.classList.remove('is-visible', 'is-pinching');
      virtualCursor.style.transform = 'translate(-120px, -120px)';
    }
  }

  // 4. Start Gesture Control Lifecycle
  async function startGestureControl() {
    stopTracksAndLoops();
    createHUDDOM();
    clearHudError();
    hudElement.classList.add('is-active');

    if (!window.isSecureContext) {
      setHudStatus('SECURE CONTEXT REQUIRED', 'CAMERA PERMISSION DENIED', true);
      showHudError('Camera access requires HTTPS or localhost.');
      return;
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setHudStatus('UNSUPPORTED BROWSER', 'CAMERA PERMISSION DENIED', true);
      showHudError('navigator.mediaDevices.getUserMedia is unavailable.');
      return;
    }

    setHudStatus('CONNECTING CAMERA', 'CONNECTING CAMERA', false);

    try {
      activeStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      videoEl.srcObject = activeStream;
      await videoEl.play();

      if (window.GokulAudio) window.GokulAudio.play('gesture');
    } catch (err) {
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      setHudStatus(
        denied ? 'CAMERA PERMISSION DENIED' : 'CAMERA ERROR',
        denied ? 'CAMERA PERMISSION DENIED' : 'CAMERA UNAVAILABLE',
        true
      );
      showHudError(denied ? 'Camera permission denied. Allow access and retry.' : (err.message || 'Unable to access camera.'));
      stopTracksAndLoops();
      return;
    }

    setHudStatus('LOADING HAND MODEL', 'LOADING HAND MODEL', false);

    try {
      await loadMediaPipeHands();
      handsModel = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      handsModel.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.55,
        minTrackingConfidence: 0.55
      });
      handsModel.onResults(onHandResults);
    } catch (err) {
      setHudStatus('MODEL LOAD FAILED', 'MODEL LOAD FAILED', true);
      showHudError(err.message || 'Failed to initialize hand tracking model.');
      stopTracksAndLoops();
      return;
    }

    isTracking = true;
    setHudStatus('TRACKING ACTIVE', 'NO HAND DETECTED', false);
    scheduleNextFrame();
    animateVirtualCursor();
  }

  function scheduleNextFrame() {
    if (!isTracking || !videoEl) return;
    if (typeof videoEl.requestVideoFrameCallback === 'function') {
      frameLoopType = 'rvfc';
      frameLoopId = videoEl.requestVideoFrameCallback(processVideoFrame);
    } else {
      frameLoopType = 'raf';
      frameLoopId = requestAnimationFrame(processVideoFrame);
    }
  }

  async function processVideoFrame() {
    if (!isTracking || !handsModel || !videoEl || videoEl.paused || videoEl.ended) return;

    if (!isSendingFrame && videoEl.readyState >= 2) {
      isSendingFrame = true;
      try {
        await handsModel.send({ image: videoEl });
      } catch (err) {
        console.warn('MediaPipe frame inference error:', err);
        setHudStatus('MODEL LOAD FAILED', 'MODEL LOAD FAILED', true);
        showHudError('Hand model processing failed. Click RETRY.');
        stopTracksAndLoops();
        return;
      } finally {
        isSendingFrame = false;
      }
    }

    if (isTracking) {
      scheduleNextFrame();
    }
  }

  function animateVirtualCursor() {
    if (!isTracking) return;

    cursorX += (targetCursorX - cursorX) * 0.35;
    cursorY += (targetCursorY - cursorY) * 0.35;

    if (virtualCursor) {
      virtualCursor.classList.toggle('is-visible', hasHand);
      if (hasHand) {
        virtualCursor.style.transform = `translate(${cursorX.toFixed(1)}px, ${cursorY.toFixed(1)}px)`;
      }
    }

    cursorRafId = requestAnimationFrame(animateVirtualCursor);
  }

  function isFingerExtended(wrist, landmarks, tipIdx, pipIdx) {
    const tip = landmarks[tipIdx];
    const pip = landmarks[pipIdx];
    const dTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
    const dPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
    return dTip > dPip * 1.12;
  }

  function isFingerCurled(wrist, landmarks, tipIdx, pipIdx) {
    const tip = landmarks[tipIdx];
    const pip = landmarks[pipIdx];
    const dTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
    const dPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
    return dTip < dPip * 1.05;
  }

  function isTwoFingerScrollPose(landmarks) {
    const wrist = landmarks[0];
    const indexExtended = isFingerExtended(wrist, landmarks, 8, 6);
    const middleExtended = isFingerExtended(wrist, landmarks, 12, 10);
    const ringCurled = isFingerCurled(wrist, landmarks, 16, 14);
    const pinkyCurled = isFingerCurled(wrist, landmarks, 20, 18);
    return indexExtended && middleExtended && ringCurled && pinkyCurled;
  }

  function applyScrollStep() {
    scrollRafId = null;
    if (Math.abs(pendingScrollPx) < 0.5) {
      pendingScrollPx = 0;
      return;
    }
    const step = pendingScrollPx * SCROLL_SMOOTHING;
    pendingScrollPx -= step;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const nextY = clamp(window.scrollY + step, 0, maxScroll);
    window.scrollTo({ top: nextY, behavior: 'instant' });

    if (Math.abs(pendingScrollPx) >= 0.5) {
      scrollRafId = requestAnimationFrame(applyScrollStep);
    } else {
      pendingScrollPx = 0;
    }
  }

  function scheduleScrollDelta(deltaPx) {
    pendingScrollPx += deltaPx;
    if (!scrollRafId) {
      scrollRafId = requestAnimationFrame(applyScrollStep);
    }
  }

  function setScrollIndicator(active, direction) {
    if (!hudScrollIndicator) return;
    if (!active) {
      hudScrollIndicator.style.display = 'none';
      return;
    }
    hudScrollIndicator.style.display = 'inline-flex';
    hudScrollIndicator.textContent = direction === 'down'
      ? '↓ SCROLL DOWN'
      : direction === 'up'
        ? '↑ SCROLL UP'
        : '↕ SCROLL MODE ACTIVE';
  }

  // 5. Hand Landmark Interpretation (Shared by live MediaPipe & fixture tests)
  function interpretLandmarks(landmarks, now = Date.now()) {
    if (!landmarks || landmarks.length < 21) {
      hasHand = false;
      gestureMode = 'idle';
      isPinchingState = false;
      wristHistory = [];
      lastWristX = null;
      awaitingSwipeNeutral = false;
      neutralFrames = 0;
      scrollAnchorY = null;
      pendingScrollPx = 0;
      lastScrollDirection = null;
      scrollExitNeutralFrames = 0;
      setScrollIndicator(false, null);
      setHudStatus('TRACKING ACTIVE', 'NO HAND DETECTED', false);
      if (virtualCursor) {
        virtualCursor.classList.remove('is-visible', 'is-pinching', 'is-scrolling');
      }
      return { handDetected: false, mode: 'idle' };
    }

    hasHand = true;
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const middleMcp = landmarks[9];

    // Mirrored X mapping with viewport clamping
    const normX = clamp(1 - indexTip.x, 0, 1);
    const normY = clamp(indexTip.y, 0, 1);
    targetCursorX = clamp(normX * window.innerWidth, 8, Math.max(8, window.innerWidth - 8));
    targetCursorY = clamp(normY * window.innerHeight, 8, Math.max(8, window.innerHeight - 8));

    if (virtualCursor && !virtualCursor.classList.contains('is-visible')) {
      cursorX = targetCursorX;
      cursorY = targetCursorY;
      virtualCursor.classList.add('is-visible');
      virtualCursor.style.transform = `translate(${cursorX.toFixed(1)}px, ${cursorY.toFixed(1)}px)`;
    }

    // Check Two-Finger Scroll Mode (mutually exclusive with pinch & swipe)
    const twoFingerScroll = isTwoFingerScrollPose(landmarks);

    if (twoFingerScroll) {
      const scrollMidY = (indexTip.y + middleTip.y) / 2;
      if (gestureMode !== 'scroll') {
        gestureMode = 'scroll';
        scrollAnchorY = scrollMidY;
        lastScrollDirection = null;
        // Clear pinch & swipe state to prevent gesture conflicts
        isPinchingState = false;
        wristHistory = [];
        awaitingSwipeNeutral = false;
        neutralFrames = 0;
        scrollExitNeutralFrames = 0;
      } else if (scrollAnchorY !== null) {
        const rawDeltaY = scrollMidY - scrollAnchorY;
        if (Math.abs(rawDeltaY) > SCROLL_DEAD_ZONE) {
          const effectiveDelta = rawDeltaY - Math.sign(rawDeltaY) * SCROLL_DEAD_ZONE;
          // Hand upward (negative deltaY) -> scroll webpage downward (+px)
          const deltaPx = (-effectiveDelta) * SCROLL_SENSITIVITY;
          lastScrollDirection = deltaPx > 0 ? 'down' : 'up';
          scheduleScrollDelta(deltaPx);
          scrollAnchorY = scrollMidY;
        }
      }

      if (virtualCursor) {
        virtualCursor.classList.remove('is-pinching');
        virtualCursor.classList.add('is-scrolling');
      }

      const scrollLabel = lastScrollDirection === 'down'
        ? 'SCROLL DOWN'
        : lastScrollDirection === 'up'
          ? 'SCROLL UP'
          : 'SCROLL MODE ACTIVE';
      setScrollIndicator(true, lastScrollDirection);
      setHudStatus('TRACKING ACTIVE', scrollLabel, false);

      return {
        handDetected: true,
        mode: 'scroll',
        scrollMidY,
        scrollDirection: lastScrollDirection,
        pendingScrollPx,
        clicked: false,
        swipe: null
      };
    }

    // Exiting scroll mode -> require brief neutral frames before pinch or swipe
    if (gestureMode === 'scroll') {
      scrollAnchorY = null;
      lastScrollDirection = null;
      scrollExitNeutralFrames = MODE_SWITCH_NEUTRAL_FRAMES;
      gestureMode = 'pointer';
      setScrollIndicator(false, null);
      if (virtualCursor) virtualCursor.classList.remove('is-scrolling');
    }

    if (scrollExitNeutralFrames > 0) {
      scrollExitNeutralFrames--;
      isPinchingState = false;
      wristHistory = [];
      lastWristX = 1 - wrist.x;
      setHudStatus('TRACKING ACTIVE', 'POINTER MODE', false);
      return {
        handDetected: true,
        mode: 'pointer',
        cursorX: targetCursorX,
        cursorY: targetCursorY,
        pinching: false,
        clicked: false,
        swipe: null
      };
    }

    // Pinch-to-click with palm-relative distance and hysteresis
    const palmSize = Math.max(0.05, Math.hypot(wrist.x - middleMcp.x, wrist.y - middleMcp.y));
    const pinchRatio = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y) / palmSize;

    let clicked = false;
    if (!isPinchingState && pinchRatio < PINCH_START_RATIO) {
      isPinchingState = true;
      gestureMode = 'pinch';
      if (now - lastClickTime >= PINCH_COOLDOWN_MS) {
        lastClickTime = now;
        clicked = true;
        triggerClickAt(targetCursorX, targetCursorY);
        if (window.GokulAudio) window.GokulAudio.play('click');
      }
    } else if (isPinchingState && pinchRatio > PINCH_RELEASE_RATIO) {
      isPinchingState = false;
      gestureMode = 'pointer';
    } else if (!isPinchingState) {
      gestureMode = 'pointer';
    }

    if (virtualCursor) {
      virtualCursor.classList.remove('is-scrolling');
      virtualCursor.classList.toggle('is-pinching', isPinchingState);
    }

    // Time-windowed wrist swipe tracker (disabled while pinching)
    let swipeDirection = null;
    const mirroredWristX = 1 - wrist.x;
    if (isPinchingState) {
      wristHistory = [];
    } else if (awaitingSwipeNeutral) {
      const frameStep = lastWristX === null ? 0 : Math.abs(mirroredWristX - lastWristX);
      if (frameStep < 0.025) neutralFrames++;
      else neutralFrames = 0;

      if (neutralFrames >= 3 && now - lastSwipeTime >= SWIPE_COOLDOWN_MS) {
        awaitingSwipeNeutral = false;
        wristHistory = [{ x: mirroredWristX, t: now }];
      }
    } else {
      wristHistory.push({ x: mirroredWristX, t: now });
      wristHistory = wristHistory.filter((s) => now - s.t <= SWIPE_WINDOW_MS);

      if (wristHistory.length >= 2 && now - lastSwipeTime >= SWIPE_COOLDOWN_MS) {
        let bestDelta = 0;
        for (let i = 0; i < wristHistory.length; i++) {
          const sample = wristHistory[i];
          const elapsed = now - sample.t;
          if (elapsed < SWIPE_MIN_WINDOW_MS) continue;
          const d = mirroredWristX - sample.x;
          if (Math.abs(d) > Math.abs(bestDelta)) bestDelta = d;
        }

        if (Math.abs(bestDelta) >= SWIPE_MIN_DISPLACEMENT) {
          lastSwipeTime = now;
          awaitingSwipeNeutral = true;
          neutralFrames = 0;
          wristHistory = [];
          gestureMode = 'swipe';
          swipeDirection = bestDelta < 0 ? 'left' : 'right';
          triggerCarouselSwipe(swipeDirection);
        }
      }
    }

    lastWristX = mirroredWristX;

    const readout = clicked
      ? 'PINCH CLICK'
      : swipeDirection === 'left'
        ? 'CAROUSEL NEXT'
        : swipeDirection === 'right'
          ? 'CAROUSEL PREVIOUS'
          : isPinchingState
            ? 'PINCH CLICK'
            : 'POINTER MODE';

    setHudStatus('TRACKING ACTIVE', readout, false);

    return {
      handDetected: true,
      mode: gestureMode,
      cursorX: targetCursorX,
      cursorY: targetCursorY,
      pinching: isPinchingState,
      clicked,
      swipe: swipeDirection
    };
  }

  function onHandResults(results) {
    if (!hudCanvasCtx || !isTracking) return;

    hudCanvasCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    if (results.image) {
      hudCanvasCtx.drawImage(results.image, 0, 0, hudCanvas.width, hudCanvas.height);
    }

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      drawMiniSkeleton(hudCanvasCtx, landmarks, hudCanvas.width, hudCanvas.height);
      interpretLandmarks(landmarks, Date.now());
    } else {
      interpretLandmarks(null, Date.now());
    }
  }

  function triggerCarouselSwipe(direction) {
    if (direction === 'left') {
      const nextBtn = document.getElementById('carousel-next-btn');
      if (nextBtn) nextBtn.click();
      else if (window.gokulHeroCarousel) window.gokulHeroCarousel.next();
    } else if (direction === 'right') {
      const prevBtn = document.getElementById('carousel-prev-btn');
      if (prevBtn) prevBtn.click();
      else if (window.gokulHeroCarousel) window.gokulHeroCarousel.prev();
    }
    if (window.GokulAudio) window.GokulAudio.play('mode');
  }

  function triggerClickAt(x, y) {
    if (virtualCursor) virtualCursor.style.display = 'none';
    const target = document.elementFromPoint(x, y);
    if (virtualCursor) virtualCursor.style.display = '';

    if (!target) return;
    // Never click inside Gesture HUD or Consent Modal
    if (target.closest('#gesture-hud, #gesture-consent-overlay, #gesture-stop-btn')) return;

    const clickable = target.closest('a, button, .orbital-card, .work-gallery-card a, .term-chip');
    if (clickable) clickable.click();
  }

  function drawMiniSkeleton(ctx, landmarks, w, h) {
    ctx.fillStyle = '#a3e635';
    ctx.strokeStyle = 'rgba(163, 230, 53, 0.65)';
    ctx.lineWidth = 1.5;

    for (let i = 0; i < landmarks.length; i++) {
      const pt = landmarks[i];
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Instant Hardware Killswitch
  function stopGestureControl() {
    stopTracksAndLoops();
    if (hudElement) {
      hudElement.classList.remove('is-active', 'has-error');
    }
    clearHudError();
    setHudStatus('CAMERA PERMISSION REQUIRED', 'CAMERA PERMISSION REQUIRED', false);
  }

  // Keyboard shortcut: ESC stops camera immediately
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isTracking || activeStream || (hudElement && hudElement.classList.contains('is-active'))) {
        e.preventDefault();
        stopGestureControl();
      } else if (consentOverlay && consentOverlay.classList.contains('is-open')) {
        closeConsentModal();
      }
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (isTracking || activeStream)) {
      stopGestureControl();
    }
  });

  window.addEventListener('pagehide', () => {
    if (isTracking || activeStream) {
      stopGestureControl();
    }
  });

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
  window.__gokulInterpretGestureLandmarks = (landmarks, now) => {
    createHUDDOM();
    return interpretLandmarks(landmarks, now);
  };
})();
