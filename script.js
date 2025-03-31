import * as THREE from 'three';
import config from './config.js';

let scene, camera, renderer, analyser, dataArray, bufferLength;
let barsGroup;
let audioContext;
let mediaStreamSource;
let audioStream;

const container = document.getElementById('container');
const startButton = document.getElementById('startButton');
const infoElement = document.getElementById('info');

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(config.backgroundColor);

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = config.cameraPositionZ;

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Create Bars
    barsGroup = new THREE.Group();
    const barGeometry = new THREE.BoxGeometry(config.barWidth, 1, config.barDepth); // Initial height 1
    const barMaterial = new THREE.MeshBasicMaterial({ color: config.barColor });

    const angleStep = (Math.PI * 2) / config.barCount;
    for (let i = 0; i < config.barCount; i++) {
        const bar = new THREE.Mesh(barGeometry, barMaterial);
        const angle = angleStep * i;
        const x = config.circleRadius * Math.cos(angle);
        const z = config.circleRadius * Math.sin(angle);
        bar.position.set(x, 0, z);
        bar.lookAt(0, 0, 0); // Make bars face the center
        barsGroup.add(bar);
    }
    scene.add(barsGroup);

    // Handle Window Resize
    window.addEventListener('resize', onWindowResize, false);

    // Start Button Event Listener
    startButton.addEventListener('click', startVisualization);
}

async function startVisualization() {
    startButton.disabled = true;
    infoElement.textContent = 'Waiting for audio stream selection...';

    try {
        // Get audio stream from tab capture
        audioStream = await navigator.mediaDevices.getDisplayMedia({
            video: true, // Need video true to get tab selection prompt, but we only use audio
            audio: true,
            preferCurrentTab: true // Suggests the current tab
        });

        // --- Check if audio track exists ---
        const audioTracks = audioStream.getAudioTracks();
        if (audioTracks.length === 0) {
             infoElement.textContent = 'Selected source does not have audio. Please select a tab playing audio.';
             startButton.disabled = false;
             // Stop potentially captured video track
             audioStream.getVideoTracks().forEach(track => track.stop());
             return; // Exit if no audio track
        }

        // Stop the video track as we only need audio
        audioStream.getVideoTracks().forEach(track => track.stop());

        // Setup Audio Context and Analyser
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = config.barCount * 2; // Must be power of 2
        analyser.smoothingTimeConstant = config.smoothingTimeConstant;

        mediaStreamSource = audioContext.createMediaStreamSource(audioStream);
        mediaStreamSource.connect(analyser);
        // Don't connect analyser to destination (speakers) to avoid echo

        bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);

        infoElement.textContent = 'Visualizer running!';
        animate();

    } catch (error) {
        console.error('Error accessing media devices.', error);
        infoElement.textContent = `Error: ${error.message}. Please ensure you grant permission and select a source with audio.`;
        startButton.disabled = false;
        // Clean up resources if error occurs after stream started
        if (audioStream) {
            audioStream.getTracks().forEach(track => track.stop());
        }
        if (audioContext && audioContext.state !== 'closed') {
            audioContext.close();
        }
    }
}


function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    if (analyser) {
        analyser.getByteFrequencyData(dataArray);

        barsGroup.children.forEach((bar, index) => {
            // Scale frequency data (0-255) to bar height
            const scale = dataArray[index] / 255;
            let height = scale * config.barMaxHeight;
            height = Math.max(height, 0.1); // Ensure minimum height

            // Animate bar height smoothly (optional, but looks nicer)
            // bar.scale.y += (height - bar.scale.y) * 0.2; // Simple lerp
            // bar.position.y = bar.scale.y / 2;

            // Direct scaling (simpler)
            bar.scale.y = height;
            bar.position.y = height / 2; // Adjust position based on new height
        });

        // Rotate the entire group
        barsGroup.rotation.y += config.rotationSpeed;
    }

    renderer.render(scene, camera);
}

init(); // Initialize Three.js setup but don't start animation loop yet
`````` index.html
<!DOCTYPE html>
<html>
<head>
    <title>3D Audio Visualizer</title>
    <link rel="stylesheet" href="style.css">
    <script type="importmap">
    {
        "imports": {
            "three": "https://unpkg.com/three@0.160.0/build/three.module.js"
        }
    }
    </script>
</head>
<body>
    <div id="container"></div>
    <div id="controls">
        <button id="startButton">Start Visualization</button>
        <p id="info">Click "Start Visualization" and select a browser tab with audio playing to begin.</p>
    </div>
    <script type="module" src="config.js"></script>
    <script type="module" src="script.js"></script>
</body>
</html>

import * BETHREE from 'three';
import config from './config.js';

let scene, camera, renderer, analyser, dataArray, bufferLength;
let barsGroup;
let audioContext;
let mediaStreamSource;
let audioStream;
let animationId = null; // To store the requestAnimationFrame ID

const container = document.getElementById('container');
const startButton = document.getElementById('startButton');
const infoElement = document.getElementById('info');

// --- Initialization ---

function initThreeJS() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(config.backgroundColor);
    if (config.fogNear < config.fogFar) {
      scene.fog = new THREE.Fog(config.fogColor, config.fogNear, config.fogFar);
    }


    // Camera
    camera = new THREE.PerspectiveCamera(config.cameraFov, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = config.cameraPositionZ;
    camera.lookAt(0, 0, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Lighting (optional, but can enhance materials)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);
    // const pointLight = new THREE.PointLight(0xffffff, 0.8);
    // camera.add(pointLight); // Attach light to camera
    // scene.add(camera);

    // Create Bars
    barsGroup = new THREE.Group();
    const barGeometry = new THREE.BoxGeometry(config.barWidth, 1, config.barDepth); // Initial height 1
    // Use MeshStandardMaterial for potential lighting effects
    const barMaterial = new THREE.MeshStandardMaterial({
        color: config.barColor,
        emissive: config.barEmissiveColor, // Make bars glow slightly
        roughness: 0.7,
        metalness: 0.3
    });

    // Ensure barCount is valid based on fftSize
    const actualBarCount = Math.min(config.barCount, config.fftSize / 2);
    if (config.barCount > actualBarCount) {
        console.warn(`config.barCount (${config.barCount}) reduced to ${actualBarCount} (fftSize/2)`);
    }


    const angleStep = (Math.PI * 2) / actualBarCount;
    for (let i = 0; i < actualBarCount; i++) {
        const bar = new THREE.Mesh(barGeometry, barMaterial.clone()); // Clone material for potential individual changes
        const angle = angleStep * i;
        const x = config.circleRadius * Math.cos(angle);
        const z = config.circleRadius * Math.sin(angle);
        bar.position.set(x, 0.05, z); // Start slightly above ground
        bar.scale.y = 0.1; // Start very short
        bar.lookAt(0, 0, 0); // Make bars face the center
        bar.userData.targetScaleY = 0.1; // Store target scale for smooth animation
        barsGroup.add(bar);
    }
    scene.add(barsGroup);

    // Handle Window Resize
    window.addEventListener('resize', onWindowResize, false);

    // Start Button Event Listener
    startButton.addEventListener('click', handleStartButtonClick);
}

// --- Audio Handling ---

async function setupAudio() {
    try {
        // 1. Get Media Stream (Screen Capture with Audio)
        audioStream = await navigator.mediaDevices.getDisplayMedia({
            video: true, // Required to prompt for tab selection with audio
            audio: {
                // Try to constrain to browser audio output if available
                // Note: This specific constraint might not be universally supported
                // but it's the intention. Fallback is any audio.
                mandatory: {
                    chromeMediaSource: 'tab' // Attempt to prioritize tab audio
                }
            },
            preferCurrentTab: true
        });

        // 2. Check for Audio Track
        const audioTracks = audioStream.getAudioTracks();
        if (audioTracks.length === 0) {
            infoElement.textContent = 'Error: Selected source has no audio track. Please choose a tab playing sound.';
             // Stop potentially captured video track if it exists
             audioStream.getVideoTracks().forEach(track => track.stop());
            return false; // Indicate failure
        }

        // 3. Stop Video Track (We don't need it)
        audioStream.getVideoTracks().forEach(track => track.stop());

        // 4. Create Audio Context and Analyser
        // Use existing context if available (e.g., after stopping/restarting)
        if (!audioContext || audioContext.state === 'closed') {
             audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        analyser = audioContext.createAnalyser();
        analyser.fftSize = config.fftSize;
        analyser.smoothingTimeConstant = config.smoothingTimeConstant;

        // 5. Create Media Stream Source and Connect
        mediaStreamSource = audioContext.createMediaStreamSource(audioStream);
        mediaStreamSource.connect(analyser);
        // DO NOT connect analyser to audioContext.destination to avoid feedback loop

        bufferLength = analyser.frequencyBinCount; // == fftSize / 2
        dataArray = new Uint8Array(bufferLength);

        // Add listener to stop animation if the audio track ends
        audioTracks[0].onended = () => {
            console.log("Audio track ended.");
            stopVisualization("Audio source ended.");
        };


        return true; // Indicate success

    } catch (error) {
        console.error('Error accessing media devices or setting up audio:', error);
        let message = 'Error accessing media devices.';
        if (error.name === 'NotAllowedError') {
            message = 'Permission denied. Please allow screen/audio capture.';
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
             message = 'No compatible media devices found.';
        } else if (error.message.includes("Requested device not found")) {
            message = 'Selected source might have been closed or lost.';
        } else {
            message = `Error: ${error.message}`;
        }
        infoElement.textContent = message;
        cleanupAudioResources(); // Clean up on error
        return false; // Indicate failure
    }
}

// --- Control Flow ---

async function handleStartButtonClick() {
    startButton.disabled = true;
    infoElement.textContent = 'Requesting audio source...';

    // Stop existing animation if running
    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    cleanupAudioResources(); // Clean up previous stream/context if any

    const audioReady = await setupAudio();

    if (audioReady) {
        infoElement.textContent = 'Visualizer running!';
        animate(); // Start the animation loop
    } else {
        startButton.disabled = false; // Re-enable button on failure
        // Error message already set in setupAudio
    }
}

function stopVisualization(reason = "Visualization stopped.") {
     if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    cleanupAudioResources();
    infoElement.textContent = reason;
    startButton.disabled = false;

    // Optionally reset bars to initial state
     barsGroup.children.forEach(bar => {
        bar.userData.targetScaleY = 0.1; // Reset target scale
     });
     // Run one last frame to animate bars down smoothly
     requestAnimationFrame(renderFrame);
}

function cleanupAudioResources() {
    if (mediaStreamSource) {
        mediaStreamSource.disconnect();
        mediaStreamSource = null;
    }
    if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
        audioStream = null;
    }
     if (audioContext && audioContext.state !== 'closed') {
         // Closing the context is often good practice, but can sometimes
         // cause issues if you want to quickly restart.
         // Consider audioContext.suspend() if you plan to reuse it.
         audioContext.close().catch(e => console.warn("Error closing AudioContext:", e));
         // audioContext = null; // Should be recreated if closed
    }
     analyser = null; // Reset analyser reference
}

// --- Animation & Rendering ---

function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    animationId = requestAnimationFrame(animate); // Store the ID

    if (analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray); // Fill dataArray

        const actualBarCount = Math.min(config.barCount, bufferLength); // Use actual number of bars

        barsGroup.children.forEach((bar, index) => {
            if (index >= actualBarCount) return; // Skip extra bars if config changed

            // Scale frequency data (0-255) to bar height
            // Use a non-linear scale for better visual response (e.g., sqrt or pow)
            const rawValue = dataArray[index] / 255; // Normalize 0-1
            const scaledValue = Math.pow(rawValue, 2); // Square the value for more emphasis on louder sounds

            let targetHeight = scaledValue * config.barMaxHeight * config.heightMultiplier;
            targetHeight = Math.max(targetHeight, 0.1); // Ensure minimum height

            bar.userData.targetScaleY = targetHeight; // Store the target

            // Smoothly interpolate current scale towards the target scale
            const currentScaleY = bar.scale.y;
            const newScaleY = currentScaleY + (bar.userData.targetScaleY - currentScaleY) * config.smoothingAmount;

            bar.scale.y = newScaleY;
            bar.position.y = newScaleY / 2; // Adjust position based on new height (center pivot)

            // Optional: Color based on height/frequency (Example)
            // const hue = (index / actualBarCount) * 0.3 + 0.3; // Example hue range (green-ish)
            // const saturation = 1.0;
            // const lightness = Math.min(0.5 + scaledValue * 0.5, 1.0); // Brighter for taller bars
            // bar.material.color.setHSL(hue, saturation, lightness);

        });

        // Rotate the entire group
        barsGroup.rotation.y += config.rotationSpeed;
    } else {
         // If no analyser, maybe smoothly animate bars down?
         let allBarsDown = true;
         barsGroup.children.forEach(bar => {
             const currentScaleY = bar.scale.y;
             const newScaleY = currentScaleY + (0.1 - currentScaleY) * config.smoothingAmount * 2; // Faster decay
             bar.scale.y = newScaleY;
             bar.position.y = newScaleY / 2;
             if (newScaleY > 0.11) allBarsDown = false; // Check if any bar is still significantly up
         });
         // Could potentially stop animation loop if all bars are down and no audio
         // if (allBarsDown && !audioContext) cancelAnimationFrame(animationId);
    }


    renderFrame();
}

function renderFrame() {
     if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

// --- Start ---
initThreeJS();
infoElement.textContent = 'Ready. Click Start and select a tab with audio.'; // Initial message

