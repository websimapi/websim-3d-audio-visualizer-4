export default {
    // Visualizer Settings
    barCount: 128,         // Number of bars (should be a power of 2)
    barMaxHeight: 20,      // Maximum height of the bars
    barWidth: 0.5,         // Width of each bar
    barDepth: 0.5,         // Depth of each bar
    circleRadius: 10,      // Radius of the circle the bars form
    rotationSpeed: 0.001, // Speed at which the visualizer rotates
    smoothingTimeConstant: 0.8, // Audio smoothing (0 to 1)

    // Camera Settings
    cameraPositionZ: 30,

    // Colors
    barColor: 0x00ff00,    // Color of the bars
    backgroundColor: 0x000000, // Background color of the scene
};

export default {
    // Visualizer Settings
    barCount: 128,         // Number of bars (must be power of 2, <= analyser.fftSize / 2)
    barMaxHeight: 25,      // Maximum height of the bars
    barWidth: 0.4,         // Width of each bar
    barDepth: 0.4,         // Depth of each bar
    circleRadius: 12,      // Radius of the circle the bars form
    rotationSpeed: 0.0015, // Speed at which the visualizer rotates (radians per frame)
    heightMultiplier: 1.0, // Overall multiplier for bar height
    smoothingAmount: 0.15, // Lerp factor for smooth height changes (0-1, lower is smoother)

    // Audio Analyzer Settings
    fftSize: 256, // Must be power of 2 (32, 64, 128, 256, 512, ...). barCount <= fftSize / 2
    smoothingTimeConstant: 0.8, // Audio smoothing (0 to 1), higher value means slower response

    // Camera Settings
    cameraPositionZ: 35,
    cameraFov: 75,

    // Colors
    barColor: 0x00ff00,       // Base color of the bars
    barEmissiveColor: 0x003300, // Emissive color for a glow effect
    backgroundColor: 0x000000, // Background color of the scene
    fogColor: 0x000000,       // Fog color
    fogNear: 20,              // Fog start distance
    fogFar: 60,               // Fog end distance
};

