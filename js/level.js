export function generateLevel(config) {
    const walls = [];
    
    // Add border walls if specified
    if (config.walls.border) {
        // Top and bottom walls
        for (let x = 0; x < config.width; x++) {
            walls.push({ x, y: 0 });
            walls.push({ x, y: config.height - 1 });
        }
        
        // Left and right walls
        for (let y = 1; y < config.height - 1; y++) {
            walls.push({ x: 0, y });
            walls.push({ x: config.width - 1, y });
        }
    }
    
    // Add obstacles
    for (const obstacle of config.walls.obstacles) {
        if (obstacle.type === 'rect') {
            // Add rectangular obstacle
            for (let x = obstacle.x; x < obstacle.x + obstacle.width; x++) {
                for (let y = obstacle.y; y < obstacle.y + obstacle.height; y++) {
                    walls.push({ x, y });
                }
            }
        } else if (obstacle.type === 'line') {
            // Add line obstacle
            if (obstacle.direction === 'horizontal') {
                for (let x = obstacle.x; x < obstacle.x + obstacle.length; x++) {
                    walls.push({ x, y: obstacle.y });
                }
            } else {
                for (let y = obstacle.y; y < obstacle.y + obstacle.length; y++) {
                    walls.push({ x: obstacle.x, y });
                }
            }
        }
    }
    
    return walls;
}

export function getLevelConfig(level, width, height) {
    // Base configuration
    const config = {
        width,
        height,
        start: { x: 4, y: Math.floor(height / 2) }, 
        // Randomize exit position (away from start)
        exit: { x: Math.floor(width * 0.75) + Math.floor(Math.random() * (width * 0.2)), 
               y: Math.floor(Math.random() * (height - 4)) + 2 },
        walls: {
            border: true,
            obstacles: []
        },
        stars: [],
        key: null
    };
    
    // Customize based on level
    switch(level) {
        case 1:
            // Level 1: Simple level with few stars and no key
            // Randomize star positions
            for (let i = 0; i < 3; i++) {
                config.stars.push({
                    x: 2 + Math.floor(Math.random() * (width - 4)),
                    y: 2 + Math.floor(Math.random() * (height - 4))
                });
            }
            config.walls.obstacles = [
                { type: 'rect', x: Math.floor(width / 3), y: Math.floor(height / 4), width: 3, height: 3 },
                { type: 'rect', x: Math.floor(2 * width / 3), y: Math.floor(3 * height / 4), width: 3, height: 3 }
            ];
            break;
            
        case 2:
            // Level 2: More obstacles and stars
            // Randomize star positions
            for (let i = 0; i < 5; i++) {
                config.stars.push({
                    x: 2 + Math.floor(Math.random() * (width - 4)),
                    y: 2 + Math.floor(Math.random() * (height - 4))
                });
            }
            // Randomize key position
            config.key = { 
                x: 2 + Math.floor(Math.random() * (width - 4)), 
                y: 2 + Math.floor(Math.random() * (height - 4)) 
            };
            config.walls.obstacles = [
                { type: 'line', direction: 'horizontal', x: Math.floor(width / 4), y: Math.floor(height / 3), length: Math.floor(width / 2) },
                { type: 'line', direction: 'horizontal', x: Math.floor(width / 4), y: Math.floor(2 * height / 3), length: Math.floor(width / 2) },
                { type: 'rect', x: Math.floor(width / 2), y: Math.floor(height / 2) - 1, width: 2, height: 2 }
            ];
            break;
            
        case 3:
            // Level 3: Maze-like with more complex obstacles
            config.stars = [];
            // Generate 8 randomly placed stars
            for (let i = 0; i < 8; i++) {
                config.stars.push({
                    x: 2 + Math.floor(Math.random() * (width - 4)),
                    y: 2 + Math.floor(Math.random() * (height - 4))
                });
            }
            // Randomize key position
            config.key = { 
                x: 2 + Math.floor(Math.random() * (width - 4)), 
                y: 2 + Math.floor(Math.random() * (height - 4)) 
            };
            
            // Create a maze-like structure
            config.walls.obstacles = [
                // Vertical barriers
                { type: 'line', direction: 'vertical', x: Math.floor(width / 4), y: 2, length: Math.floor(height / 2) - 2 },
                { type: 'line', direction: 'vertical', x: Math.floor(2 * width / 4), y: Math.floor(height / 2), length: Math.floor(height / 2) - 2 },
                { type: 'line', direction: 'vertical', x: Math.floor(3 * width / 4), y: 2, length: Math.floor(height / 2) - 2 },
                
                // Horizontal barriers
                { type: 'line', direction: 'horizontal', x: 2, y: Math.floor(height / 3), length: Math.floor(width / 4) - 2 },
                { type: 'line', direction: 'horizontal', x: Math.floor(width / 4) + 1, y: Math.floor(2 * height / 3), length: Math.floor(width / 4) - 2 },
                { type: 'line', direction: 'horizontal', x: Math.floor(2 * width / 4) + 1, y: Math.floor(height / 3), length: Math.floor(width / 4) - 2 },
                { type: 'line', direction: 'horizontal', x: Math.floor(3 * width / 4) + 1, y: Math.floor(2 * height / 3), length: Math.floor(width / 4) - 3 }
            ];
            break;
            
        default:
            // For levels beyond 3, generate increasingly complex random levels
            const numStars = 5 + Math.min(10, Math.floor(level / 2));
            const numObstacles = 3 + Math.min(15, Math.floor(level * 1.5));
            
            // Generate stars
            config.stars = [];
            for (let i = 0; i < numStars; i++) {
                config.stars.push({
                    x: 2 + Math.floor(Math.random() * (width - 4)),
                    y: 2 + Math.floor(Math.random() * (height - 4))
                });
            }
            
            // Add key for levels above 2
            config.key = {
                x: 2 + Math.floor(Math.random() * (width - 4)),
                y: 2 + Math.floor(Math.random() * (height - 4))
            };
            
            // Generate obstacles
            config.walls.obstacles = [];
            for (let i = 0; i < numObstacles; i++) {
                const obstacleType = Math.random() > 0.5 ? 'rect' : 'line';
                
                if (obstacleType === 'rect') {
                    config.walls.obstacles.push({
                        type: 'rect',
                        x: 2 + Math.floor(Math.random() * (width - 7)),
                        y: 2 + Math.floor(Math.random() * (height - 7)),
                        width: 1 + Math.floor(Math.random() * 4),
                        height: 1 + Math.floor(Math.random() * 4)
                    });
                } else {
                    const direction = Math.random() > 0.5 ? 'horizontal' : 'vertical';
                    const length = 3 + Math.floor(Math.random() * 8);
                    
                    if (direction === 'horizontal') {
                        config.walls.obstacles.push({
                            type: 'line',
                            direction,
                            x: 2 + Math.floor(Math.random() * (width - length - 2)),
                            y: 2 + Math.floor(Math.random() * (height - 4)),
                            length
                        });
                    } else {
                        config.walls.obstacles.push({
                            type: 'line',
                            direction,
                            x: 2 + Math.floor(Math.random() * (width - 4)),
                            y: 2 + Math.floor(Math.random() * (height - length - 2)),
                            length
                        });
                    }
                }
            }
            break;
    }
    
    // Make sure start, exit, stars, and key positions don't overlap
    ensureNoOverlap(config);
    
    return config;
}

function ensureNoOverlap(config) {
    const isPositionFree = (x, y) => {
        // Check walls
        for (const wall of config.walls.obstacles) {
            if (wall.type === 'rect') {
                if (x >= wall.x && x < wall.x + wall.width && 
                    y >= wall.y && y < wall.y + wall.height) {
                    return false;
                }
            } else if (wall.type === 'line') {
                if (wall.direction === 'horizontal') {
                    if (y === wall.y && x >= wall.x && x < wall.x + wall.length) {
                        return false;
                    }
                } else {
                    if (x === wall.x && y >= wall.y && y < wall.y + wall.length) {
                        return false;
                    }
                }
            }
        }
        
        // Check if border and on border
        if (config.walls.border) {
            if (x === 0 || y === 0 || x === config.width - 1 || y === config.height - 1) {
                return false;
            }
        }
        
        // Check start position
        if (x === config.start.x && y === config.start.y) {
            return false;
        }
        
        // Check exit position
        if (x === config.exit.x && y === config.exit.y) {
            return false;
        }
        
        // Check key position
        if (config.key && x === config.key.x && y === config.key.y) {
            return false;
        }
        
        // Check stars
        for (const star of config.stars) {
            if (x === star.x && y === star.y) {
                return false;
            }
        }
        
        return true;
    };
    
    // Ensure start position is free and has enough space for the initial snake
    const ensureSafeStartArea = () => {
        // Need space for the initial snake (3 cells in a row)
        for (let x = 4; x < config.width - 4; x++) {
            for (let y = 4; y < config.height - 4; y++) {
                if (isPositionFree(x, y) && isPositionFree(x-1, y) && isPositionFree(x-2, y)) {
                    // Check that the surrounding area is also free (give extra space)
                    let areaSafe = true;
                    for (let dx = -1; dx <= 1; dx++) {
                        for (let dy = -1; dy <= 1; dy++) {
                            if (x+dx < 1 || x+dx >= config.width-1 || 
                                y+dy < 1 || y+dy >= config.height-1) {
                                areaSafe = false;
                                break;
                            }
                        }
                    }
                    
                    if (areaSafe) {
                        config.start.x = x;
                        config.start.y = y;
                        return true;
                    }
                }
            }
        }
        return false;
    };

    // Try to find a safe start area
    if (!ensureSafeStartArea()) {
        // If no ideal position found, at least make sure the start position is free
        if (!isPositionFree(config.start.x, config.start.y)) {
            // Find a new start position
            for (let x = 3; x < config.width - 3; x++) {
                for (let y = 3; y < config.height - 3; y++) {
                    if (isPositionFree(x, y) && isPositionFree(x-1, y) && isPositionFree(x-2, y)) {
                        config.start.x = x;
                        config.start.y = y;
                        break;
                    }
                }
            }
        }
    }
    
    // Ensure exit position is free
    if (!isPositionFree(config.exit.x, config.exit.y)) {
        // Find a new exit position
        for (let x = config.width - 2; x > 0; x--) {
            for (let y = 1; y < config.height - 1; y++) {
                if (isPositionFree(x, y)) {
                    config.exit.x = x;
                    config.exit.y = y;
                    break;
                }
            }
        }
    }
    
    // Ensure key position is free
    if (config.key && !isPositionFree(config.key.x, config.key.y)) {
        // Find a new key position
        let found = false;
        for (let x = 1; x < config.width - 1 && !found; x++) {
            for (let y = 1; y < config.height - 1 && !found; y++) {
                if (isPositionFree(x, y)) {
                    config.key.x = x;
                    config.key.y = y;
                    found = true;
                }
            }
        }
        
        // If no position is free, remove the key
        if (!found) {
            config.key = null;
        }
    }
    
    // Ensure stars positions are free
    for (let i = 0; i < config.stars.length; i++) {
        if (!isPositionFree(config.stars[i].x, config.stars[i].y)) {
            // Find a new position for this star
            let found = false;
            for (let x = 1; x < config.width - 1 && !found; x++) {
                for (let y = 1; y < config.height - 1 && !found; y++) {
                    if (isPositionFree(x, y)) {
                        config.stars[i].x = x;
                        config.stars[i].y = y;
                        found = true;
                    }
                }
            }
            
            // If no position is free, remove the star
            if (!found) {
                config.stars.splice(i, 1);
                i--;
            }
        }
    }
}