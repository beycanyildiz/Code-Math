/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *                    RAYCASTING ENGINE - MATHEMATICAL 3D RENDERING
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * A Wolfenstein 3D-style raycasting engine built from scratch using p5.js.
 * No 3D libraries used - pure mathematical projection from 2D grid to 3D view.
 * 
 * KEY ALGORITHMS:
 * - DDA (Digital Differential Analyzer) for ray-grid collision detection
 * - Fish-eye correction using cosine of relative ray angle
 * - Distance-based shading for depth/fog effect
 * 
 * Author: Demoscene Portfolio Project
 * License: MIT
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIGURATION CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    // Display settings
    SCREEN_WIDTH: 960,
    SCREEN_HEIGHT: 600,
    
    // Raycasting settings
    FOV: 60,                          // Field of View in degrees
    NUM_RAYS: 480,                    // Number of rays to cast (resolution)
    MAX_DEPTH: 20,                    // Maximum ray distance
    
    // Player settings
    PLAYER_SPEED: 0.08,               // Movement speed
    PLAYER_ROTATION_SPEED: 0.05,      // Rotation speed in radians
    PLAYER_RADIUS: 0.3,               // Collision radius
    
    // Map settings
    TILE_SIZE: 1,                     // Size of each grid cell
    
    // Visual settings
    WALL_HEIGHT: 1.0,                 // Wall height multiplier
    AMBIENT_LIGHT: 0.1,               // Minimum brightness (0-1)
    FOG_DISTANCE: 15,                 // Distance at which fog is at maximum
    
    // Colors (will be initialized in setup)
    CEILING_COLOR: null,
    FLOOR_COLOR: null,
    WALL_COLORS: []
};

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE MACHINE
// ═══════════════════════════════════════════════════════════════════════════════

const GameState = {
    SPLASH: 'splash',
    PLAYING: 'playing'
};

let currentState = GameState.SPLASH;
let splashTime = 0;
let glitchOffset = 0;

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD MAP - 2D GRID REPRESENTATION
// ═══════════════════════════════════════════════════════════════════════════════
// 0 = empty space, 1-4 = different wall types

const WORLD_MAP = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 2, 2, 0, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0, 0, 4, 4, 0, 1],
    [1, 0, 2, 2, 0, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0, 0, 4, 4, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 2, 2, 2, 2, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 2, 2, 2, 2, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 3, 3, 0, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 2, 2, 0, 1],
    [1, 0, 3, 3, 0, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 2, 2, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

const MAP_HEIGHT = WORLD_MAP.length;
const MAP_WIDTH = WORLD_MAP[0].length;

// ═══════════════════════════════════════════════════════════════════════════════
// PLAYER STATE
// ═══════════════════════════════════════════════════════════════════════════════

const player = {
    x: 10.5,                          // Starting X position (center of a tile)
    y: 10.5,                          // Starting Y position (center of a tile)
    angle: 0,                         // Facing direction in radians
    
    // Movement velocity for smooth motion
    velX: 0,
    velY: 0,
    velAngle: 0
};

// Input state for handling multiple simultaneous key presses
const keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    strafeLeft: false,
    strafeRight: false
};

// ═══════════════════════════════════════════════════════════════════════════════
// P5.JS SETUP
// ═══════════════════════════════════════════════════════════════════════════════

function setup() {
    // Create canvas and attach to container
    const canvas = createCanvas(CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
    canvas.parent('canvas-container');
    
    // Initialize colors
    CONFIG.CEILING_COLOR = color(30, 35, 45);
    CONFIG.FLOOR_COLOR = color(60, 55, 50);
    
    // Wall colors for different wall types (index matches wall value in map)
    CONFIG.WALL_COLORS = [
        null,                              // 0 = empty (not used)
        color(180, 50, 50),               // 1 = Red walls
        color(50, 180, 80),               // 2 = Green walls  
        color(50, 80, 180),               // 3 = Blue walls
        color(180, 140, 50)               // 4 = Yellow/Gold walls
    ];
    
    // Performance settings
    frameRate(60);
    noSmooth();                           // Pixel-perfect rendering
    
    console.log("Raycasting Engine Initialized");
    console.log(`Resolution: ${CONFIG.SCREEN_WIDTH}x${CONFIG.SCREEN_HEIGHT}`);
    console.log(`FOV: ${CONFIG.FOV}° | Rays: ${CONFIG.NUM_RAYS}`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN GAME LOOP
// ═══════════════════════════════════════════════════════════════════════════════

function draw() {
    switch (currentState) {
        case GameState.SPLASH:
            renderSplashScreen();
            break;
            
        case GameState.PLAYING:
            updateInput();
            updatePlayer();
            const rays = castRays();
            render3DScene(rays);
            renderHUD();
            break;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SPLASH SCREEN - RETRO TERMINAL AESTHETIC
// ═══════════════════════════════════════════════════════════════════════════════

function renderSplashScreen() {
    splashTime += deltaTime / 1000;
    
    // CRT-style background with scan lines
    background(0, 5, 10);
    
    // Animated scan lines
    stroke(0, 20, 30, 30);
    for (let y = 0; y < height; y += 4) {
        line(0, y + (frameCount * 0.5) % 4, width, y + (frameCount * 0.5) % 4);
    }
    
    // Glitch effect offset
    glitchOffset = random() > 0.98 ? random(-10, 10) : glitchOffset * 0.9;
    
    // Main title with neon glow effect
    push();
    translate(glitchOffset, 0);
    
    // Outer glow layers
    for (let i = 5; i > 0; i--) {
        textAlign(CENTER, CENTER);
        textSize(72);
        textStyle(BOLD);
        fill(0, 255, 200, 20 * i);
        text("RAYCASTER", width / 2, height / 2 - 100 + sin(splashTime * 2) * 5);
    }
    
    // Main title
    fill(0, 255, 200);
    text("RAYCASTER", width / 2, height / 2 - 100 + sin(splashTime * 2) * 5);
    
    // Subtitle
    textSize(24);
    textStyle(NORMAL);
    fill(255, 100, 150, 200 + sin(splashTime * 4) * 55);
    text("MATHEMATICAL 3D RENDERING ENGINE", width / 2, height / 2 - 30);
    
    // Technical specs display
    textSize(14);
    fill(100, 200, 150);
    const specs = [
        `> DDA RAY CASTING ALGORITHM`,
        `> FISH-EYE CORRECTION ENABLED`,
        `> FOV: ${CONFIG.FOV}° | RAYS: ${CONFIG.NUM_RAYS}`,
        `> DISTANCE SHADING ACTIVE`,
        `> COLLISION DETECTION: WALL SLIDING`
    ];
    
    for (let i = 0; i < specs.length; i++) {
        const alpha = map(sin(splashTime * 3 + i * 0.5), -1, 1, 100, 255);
        fill(100, 200, 150, alpha);
        text(specs[i], width / 2, height / 2 + 40 + i * 25);
    }
    
    // Blinking "Press Enter" prompt
    if (sin(splashTime * 6) > 0) {
        textSize(28);
        fill(255, 255, 100);
        text("[ PRESS ENTER TO INITIALIZE ]", width / 2, height / 2 + 220);
    }
    
    // Decorative corner brackets
    stroke(0, 255, 200, 150);
    strokeWeight(3);
    noFill();
    
    const margin = 50;
    const bracketSize = 40;
    
    // Top-left
    line(margin, margin, margin + bracketSize, margin);
    line(margin, margin, margin, margin + bracketSize);
    
    // Top-right
    line(width - margin, margin, width - margin - bracketSize, margin);
    line(width - margin, margin, width - margin, margin + bracketSize);
    
    // Bottom-left
    line(margin, height - margin, margin + bracketSize, height - margin);
    line(margin, height - margin, margin, height - margin - bracketSize);
    
    // Bottom-right
    line(width - margin, height - margin, width - margin - bracketSize, height - margin);
    line(width - margin, height - margin, width - margin, height - margin - bracketSize);
    
    pop();
    
    // Animated particles/stars
    noStroke();
    for (let i = 0; i < 50; i++) {
        const x = (i * 137.5 + frameCount * 0.5) % width;
        const y = (i * 73.7 + frameCount * 0.3) % height;
        const size = 1 + sin(splashTime * 2 + i) * 0.5;
        fill(0, 255, 200, 50 + sin(splashTime * 3 + i) * 50);
        ellipse(x, y, size, size);
    }
    
    // Version info
    textSize(12);
    fill(80, 120, 100);
    textAlign(RIGHT, BOTTOM);
    text("v1.0.0 | p5.js Engine | 60 FPS Target", width - 20, height - 20);
}

// ═══════════════════════════════════════════════════════════════════════════════
// INPUT HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Updates player input velocities based on current key states.
 * This allows for smooth, responsive movement with multiple simultaneous inputs.
 */
function updateInput() {
    // Reset velocities
    let moveX = 0;
    let moveY = 0;
    let rotation = 0;
    
    // Forward/Backward movement
    // Movement is calculated along the player's facing direction
    if (keys.forward) {
        moveX += cos(player.angle) * CONFIG.PLAYER_SPEED;
        moveY += sin(player.angle) * CONFIG.PLAYER_SPEED;
    }
    if (keys.backward) {
        moveX -= cos(player.angle) * CONFIG.PLAYER_SPEED;
        moveY -= sin(player.angle) * CONFIG.PLAYER_SPEED;
    }
    
    /**
     * STRAFING MATH:
     * Strafe direction is perpendicular to facing direction.
     * Left strafe: angle - 90° (or angle - PI/2)
     * Right strafe: angle + 90° (or angle + PI/2)
     */
    if (keys.strafeLeft) {
        moveX += cos(player.angle - HALF_PI) * CONFIG.PLAYER_SPEED;
        moveY += sin(player.angle - HALF_PI) * CONFIG.PLAYER_SPEED;
    }
    if (keys.strafeRight) {
        moveX += cos(player.angle + HALF_PI) * CONFIG.PLAYER_SPEED;
        moveY += sin(player.angle + HALF_PI) * CONFIG.PLAYER_SPEED;
    }
    
    // Rotation
    if (keys.left) {
        rotation -= CONFIG.PLAYER_ROTATION_SPEED;
    }
    if (keys.right) {
        rotation += CONFIG.PLAYER_ROTATION_SPEED;
    }
    
    // Apply smooth interpolation for velocities
    player.velX = lerp(player.velX, moveX, 0.3);
    player.velY = lerp(player.velY, moveY, 0.3);
    player.velAngle = lerp(player.velAngle, rotation, 0.4);
}

/**
 * Updates player position with collision detection.
 * Uses wall-sliding to prevent getting stuck inside walls.
 */
function updatePlayer() {
    // Apply rotation
    player.angle += player.velAngle;
    
    // Normalize angle to [0, 2PI]
    if (player.angle < 0) player.angle += TWO_PI;
    if (player.angle >= TWO_PI) player.angle -= TWO_PI;
    
    /**
     * COLLISION DETECTION - WALL SLIDING ALGORITHM:
     * Instead of stopping completely on collision, we check X and Y separately.
     * This allows the player to "slide" along walls while moving diagonally.
     */
    
    // Calculate new positions
    const newX = player.x + player.velX;
    const newY = player.y + player.velY;
    
    // Check X movement (with padding for player radius)
    if (!isWall(newX + sign(player.velX) * CONFIG.PLAYER_RADIUS, player.y)) {
        player.x = newX;
    }
    
    // Check Y movement (with padding for player radius)
    if (!isWall(player.x, newY + sign(player.velY) * CONFIG.PLAYER_RADIUS)) {
        player.y = newY;
    }
}

/**
 * Check if a world position is inside a wall.
 * @param {number} x - World X coordinate
 * @param {number} y - World Y coordinate
 * @returns {boolean} True if position is inside a wall
 */
function isWall(x, y) {
    // Bounds checking
    const mapX = floor(x);
    const mapY = floor(y);
    
    if (mapX < 0 || mapX >= MAP_WIDTH || mapY < 0 || mapY >= MAP_HEIGHT) {
        return true;  // Treat out-of-bounds as wall
    }
    
    return WORLD_MAP[mapY][mapX] > 0;
}

/**
 * Returns the sign of a number (-1, 0, or 1)
 */
function sign(num) {
    return num > 0 ? 1 : num < 0 ? -1 : 0;
}

// Key event handlers
function keyPressed() {
    // Splash screen transition
    if (currentState === GameState.SPLASH && keyCode === ENTER) {
        currentState = GameState.PLAYING;
        return false;
    }
    
    // Game controls
    if (currentState === GameState.PLAYING) {
        if (keyCode === UP_ARROW || key === 'w' || key === 'W') keys.forward = true;
        if (keyCode === DOWN_ARROW || key === 's' || key === 'S') keys.backward = true;
        if (keyCode === LEFT_ARROW) keys.left = true;
        if (keyCode === RIGHT_ARROW) keys.right = true;
        if (key === 'a' || key === 'A') keys.strafeLeft = true;
        if (key === 'd' || key === 'D') keys.strafeRight = true;
    }
    
    return false;  // Prevent default behavior
}

function keyReleased() {
    if (keyCode === UP_ARROW || key === 'w' || key === 'W') keys.forward = false;
    if (keyCode === DOWN_ARROW || key === 's' || key === 'S') keys.backward = false;
    if (keyCode === LEFT_ARROW) keys.left = false;
    if (keyCode === RIGHT_ARROW) keys.right = false;
    if (key === 'a' || key === 'A') keys.strafeLeft = false;
    if (key === 'd' || key === 'D') keys.strafeRight = false;
    
    return false;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RAYCASTING ENGINE - DDA ALGORITHM
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Cast all rays across the field of view and return collision data.
 * 
 * @returns {Array} Array of ray hit data objects
 * 
 * MATH EXPLANATION:
 * - FOV defines the total angle of view (e.g., 60 degrees)
 * - We convert FOV to radians: FOV * PI / 180
 * - Each ray is cast at an angle from (playerAngle - FOV/2) to (playerAngle + FOV/2)
 * - The angle step between rays is: FOV / NUM_RAYS
 */
function castRays() {
    const rays = [];
    const fovRadians = radians(CONFIG.FOV);
    
    /**
     * PROJECTION PLANE DISTANCE CALCULATION:
     * 
     * The projection plane is an imaginary screen at a distance from the player.
     * To calculate wall heights correctly, we need the distance to this plane.
     * 
     * Formula: projectionPlaneDistance = (screenWidth / 2) / tan(FOV / 2)
     * 
     * This comes from trigonometry:
     * - The half-width of the screen subtends an angle of FOV/2
     * - tan(FOV/2) = (screenWidth/2) / distance
     * - Therefore: distance = (screenWidth/2) / tan(FOV/2)
     */
    const projectionPlaneDist = (CONFIG.SCREEN_WIDTH / 2) / tan(fovRadians / 2);
    
    // Cast each ray
    for (let i = 0; i < CONFIG.NUM_RAYS; i++) {
        // Calculate ray angle
        // Rays are evenly distributed across the FOV
        const rayOffset = (i / CONFIG.NUM_RAYS - 0.5) * fovRadians;
        const rayAngle = player.angle + rayOffset;
        
        // Cast the ray using DDA algorithm
        const hit = castSingleRay(rayAngle);
        
        /**
         * FISH-EYE CORRECTION:
         * 
         * Raw ray distances create a "fish-eye" distortion because rays at the
         * edges of the FOV travel further to reach walls that are actually the
         * same perpendicular distance away.
         * 
         * To fix this, we multiply the distance by cos(rayOffset), where rayOffset
         * is the angle between this ray and the player's central viewing direction.
         * 
         * This projects the ray distance onto the viewing direction, giving us
         * the perpendicular distance to the wall.
         */
        hit.correctedDistance = hit.distance * cos(rayOffset);
        hit.projectionPlaneDist = projectionPlaneDist;
        hit.screenX = i;
        
        rays.push(hit);
    }
    
    return rays;
}

/**
 * Cast a single ray using the DDA (Digital Differential Analyzer) algorithm.
 * 
 * DDA ALGORITHM EXPLANATION:
 * DDA finds ray-grid intersections by stepping through the grid one cell at a time.
 * Instead of stepping by a fixed distance (which might skip cells), we step to
 * the next grid line intersection, either horizontal or vertical.
 * 
 * Key insight: The ray will cross grid lines at regular intervals determined by
 * the ray's direction. We calculate how far to the next horizontal and vertical
 * grid lines, then step to whichever is closer.
 * 
 * @param {number} angle - Ray angle in radians
 * @returns {Object} Hit data including distance, wall type, and hit side
 */
function castSingleRay(angle) {
    // Ray direction vector
    const rayDirX = cos(angle);
    const rayDirY = sin(angle);
    
    // Current map cell
    let mapX = floor(player.x);
    let mapY = floor(player.y);
    
    /**
     * DELTA DISTANCES:
     * deltaDistX = how far the ray travels to cross ONE unit in X
     * deltaDistY = how far the ray travels to cross ONE unit in Y
     * 
     * Using the formula: deltaDistX = |1 / rayDirX|
     * If rayDirX is 0, the ray never crosses vertical grid lines (infinite distance)
     */
    const deltaDistX = rayDirX === 0 ? Infinity : abs(1 / rayDirX);
    const deltaDistY = rayDirY === 0 ? Infinity : abs(1 / rayDirY);
    
    // Step direction (+1 or -1)
    const stepX = rayDirX < 0 ? -1 : 1;
    const stepY = rayDirY < 0 ? -1 : 1;
    
    /**
     * SIDE DISTANCES:
     * sideDistX = distance from current position to next vertical grid line
     * sideDistY = distance from current position to next horizontal grid line
     * 
     * These are calculated based on the fractional position within the current cell.
     */
    let sideDistX, sideDistY;
    
    if (rayDirX < 0) {
        // Moving left: distance to left edge of current cell
        sideDistX = (player.x - mapX) * deltaDistX;
    } else {
        // Moving right: distance to right edge of current cell
        sideDistX = (mapX + 1 - player.x) * deltaDistX;
    }
    
    if (rayDirY < 0) {
        // Moving up: distance to top edge of current cell
        sideDistY = (player.y - mapY) * deltaDistY;
    } else {
        // Moving down: distance to bottom edge of current cell
        sideDistY = (mapY + 1 - player.y) * deltaDistY;
    }
    
    // DDA loop - step through the grid
    let hit = false;
    let side = 0;  // 0 = vertical wall (NS), 1 = horizontal wall (EW)
    let wallType = 0;
    
    while (!hit) {
        // Jump to next grid square
        if (sideDistX < sideDistY) {
            sideDistX += deltaDistX;
            mapX += stepX;
            side = 0;  // Hit vertical grid line
        } else {
            sideDistY += deltaDistY;
            mapY += stepY;
            side = 1;  // Hit horizontal grid line
        }
        
        // Check bounds
        if (mapX < 0 || mapX >= MAP_WIDTH || mapY < 0 || mapY >= MAP_HEIGHT) {
            break;
        }
        
        // Check for wall
        if (WORLD_MAP[mapY][mapX] > 0) {
            hit = true;
            wallType = WORLD_MAP[mapY][mapX];
        }
    }
    
    /**
     * PERPENDICULAR DISTANCE CALCULATION:
     * 
     * We calculate the perpendicular distance to the wall, not the Euclidean distance.
     * This avoids additional fish-eye distortion.
     * 
     * For a vertical hit (side = 0):
     *   perpDist = (mapX - player.x + (1 - stepX) / 2) / rayDirX
     * 
     * For a horizontal hit (side = 1):
     *   perpDist = (mapY - player.y + (1 - stepY) / 2) / rayDirY
     */
    let perpWallDist;
    
    if (side === 0) {
        perpWallDist = (mapX - player.x + (1 - stepX) / 2) / rayDirX;
    } else {
        perpWallDist = (mapY - player.y + (1 - stepY) / 2) / rayDirY;
    }
    
    // Calculate exact wall hit position (for texturing, if implemented)
    let wallX;
    if (side === 0) {
        wallX = player.y + perpWallDist * rayDirY;
    } else {
        wallX = player.x + perpWallDist * rayDirX;
    }
    wallX -= floor(wallX);  // Get fractional part (0-1)
    
    return {
        distance: perpWallDist,
        wallType: wallType,
        side: side,
        wallX: wallX,
        mapX: mapX,
        mapY: mapY
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3D SCENE RENDERING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Render the 3D view based on ray hit data.
 * 
 * WALL HEIGHT CALCULATION:
 * 
 * The apparent height of a wall slice on screen is inversely proportional
 * to its distance. As distance increases, walls appear shorter.
 * 
 * Formula: wallHeight = (wallActualHeight / distance) * projectionPlaneDistance
 * 
 * This is derived from similar triangles in perspective projection.
 * 
 * @param {Array} rays - Array of ray hit data from castRays()
 */
function render3DScene(rays) {
    // Calculate column width (may be > 1 for lower ray counts)
    const columnWidth = CONFIG.SCREEN_WIDTH / CONFIG.NUM_RAYS;
    
    // Draw ceiling and floor
    noStroke();
    
    // Ceiling gradient
    for (let y = 0; y < height / 2; y++) {
        const gradientFactor = 1 - (y / (height / 2)) * 0.5;
        fill(
            red(CONFIG.CEILING_COLOR) * gradientFactor,
            green(CONFIG.CEILING_COLOR) * gradientFactor,
            blue(CONFIG.CEILING_COLOR) * gradientFactor
        );
        rect(0, y, width, 1);
    }
    
    // Floor gradient
    for (let y = height / 2; y < height; y++) {
        const gradientFactor = ((y - height / 2) / (height / 2)) * 0.7 + 0.3;
        fill(
            red(CONFIG.FLOOR_COLOR) * gradientFactor,
            green(CONFIG.FLOOR_COLOR) * gradientFactor,
            blue(CONFIG.FLOOR_COLOR) * gradientFactor
        );
        rect(0, y, width, 1);
    }
    
    // Draw walls
    for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];
        
        /**
         * WALL HEIGHT CALCULATION:
         * 
         * wallHeight = (WALL_HEIGHT * projectionPlaneDist) / correctedDistance
         * 
         * Using the corrected distance (after fish-eye correction) ensures
         * walls at the same perpendicular distance appear the same height.
         */
        const wallHeight = (CONFIG.WALL_HEIGHT * ray.projectionPlaneDist) / ray.correctedDistance;
        
        // Calculate top and bottom Y coordinates of the wall slice
        const wallTop = (CONFIG.SCREEN_HEIGHT - wallHeight) / 2;
        const wallBottom = wallTop + wallHeight;
        
        // Get base wall color
        const baseColor = CONFIG.WALL_COLORS[ray.wallType] || color(128);
        
        /**
         * DISTANCE SHADING:
         * 
         * Walls further away should appear darker to create depth/fog effect.
         * We use a linear falloff clamped between AMBIENT_LIGHT and 1.0.
         * 
         * Formula: brightness = 1 - (distance / FOG_DISTANCE)
         * 
         * Additionally, we darken the side-facing walls slightly to create
         * a simple lighting effect that helps distinguish wall orientations.
         */
        let brightness = 1 - (ray.correctedDistance / CONFIG.FOG_DISTANCE);
        brightness = constrain(brightness, CONFIG.AMBIENT_LIGHT, 1.0);
        
        // Darken side walls (horizontal hits) for pseudo-lighting
        if (ray.side === 1) {
            brightness *= 0.7;
        }
        
        // Apply brightness to base color
        const r = red(baseColor) * brightness;
        const g = green(baseColor) * brightness;
        const b = blue(baseColor) * brightness;
        
        // Draw the wall slice
        noStroke();
        fill(r, g, b);
        rect(i * columnWidth, wallTop, columnWidth + 1, wallHeight);
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// HUD (HEADS-UP DISPLAY)
// ═══════════════════════════════════════════════════════════════════════════════

function renderHUD() {
    // FPS counter
    textAlign(LEFT, TOP);
    textSize(16);
    fill(0, 255, 200, 200);
    noStroke();
    text(`FPS: ${floor(frameRate())}`, 15, 15);
    
    // Position info
    textSize(12);
    fill(200, 200, 200, 180);
    text(`POS: (${player.x.toFixed(2)}, ${player.y.toFixed(2)})`, 15, 40);
    text(`ANGLE: ${degrees(player.angle).toFixed(1)}°`, 15, 58);
    
    // Controls hint
    textAlign(RIGHT, BOTTOM);
    fill(150, 150, 150, 150);
    text("WASD / Arrow Keys to move", width - 15, height - 15);
    
    // Mini-map
    renderMiniMap();
}

/**
 * Render a small overhead mini-map for navigation reference.
 */
function renderMiniMap() {
    const mapOffsetX = width - 150;
    const mapOffsetY = 15;
    const cellSize = 6;
    
    // Background
    fill(0, 0, 0, 180);
    noStroke();
    rect(mapOffsetX - 10, mapOffsetY - 10, MAP_WIDTH * cellSize + 20, MAP_HEIGHT * cellSize + 20, 5);
    
    // Draw map cells
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            if (WORLD_MAP[y][x] > 0) {
                // Wall
                const wallColor = CONFIG.WALL_COLORS[WORLD_MAP[y][x]];
                fill(red(wallColor) * 0.6, green(wallColor) * 0.6, blue(wallColor) * 0.6);
            } else {
                // Empty space
                fill(40, 45, 50);
            }
            noStroke();
            rect(mapOffsetX + x * cellSize, mapOffsetY + y * cellSize, cellSize - 1, cellSize - 1);
        }
    }
    
    // Draw player position
    const playerMapX = mapOffsetX + player.x * cellSize;
    const playerMapY = mapOffsetY + player.y * cellSize;
    
    // Player direction line
    stroke(0, 255, 200);
    strokeWeight(2);
    const dirLength = 10;
    line(
        playerMapX,
        playerMapY,
        playerMapX + cos(player.angle) * dirLength,
        playerMapY + sin(player.angle) * dirLength
    );
    
    // Player dot
    fill(0, 255, 200);
    noStroke();
    ellipse(playerMapX, playerMapY, 5, 5);
    
    // FOV cone
    stroke(0, 255, 200, 80);
    strokeWeight(1);
    const fovHalf = radians(CONFIG.FOV) / 2;
    line(
        playerMapX,
        playerMapY,
        playerMapX + cos(player.angle - fovHalf) * 30,
        playerMapY + sin(player.angle - fovHalf) * 30
    );
    line(
        playerMapX,
        playerMapY,
        playerMapX + cos(player.angle + fovHalf) * 30,
        playerMapY + sin(player.angle + fovHalf) * 30
    );
}
