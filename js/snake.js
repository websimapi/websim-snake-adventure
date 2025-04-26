export default class Snake {
    constructor(x, y, gridSize) {
        this.gridSize = gridSize;
        this.body = [
            { x: x, y: y },
            { x: x - 1, y: y },
            { x: x - 2, y: y }
        ];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.growthPending = 0;
    }
    
    reset(x, y) {
        this.body = [
            { x: x, y: y },
            { x: x - 1, y: y },
            { x: x - 2, y: y }
        ];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.growthPending = 0;
    }
    
    changeDirection(newDirection) {
        // We store the direction change, but only apply it on the next move
        // This prevents multiple direction changes between moves
        this.nextDirection = newDirection;
    }
    
    move() {
        // Apply the pending direction change
        this.direction = this.nextDirection;
        
        // Create new head position
        const head = { ...this.body[0] };
        
        // Update head position based on direction
        switch (this.direction) {
            case 'up':
                head.y -= 1;
                break;
            case 'down':
                head.y += 1;
                break;
            case 'left':
                head.x -= 1;
                break;
            case 'right':
                head.x += 1;
                break;
        }
        
        // Add new head to the body
        this.body.unshift(head);
        
        // Remove tail unless growth is pending
        if (this.growthPending > 0) {
            this.growthPending--;
        } else {
            this.body.pop();
        }
    }
    
    grow() {
        // Queue growth for the next move
        this.growthPending += 1;
    }
    
    draw(ctx) {
        // Draw snake head
        ctx.fillStyle = '#4cd964';
        ctx.fillRect(
            this.body[0].x * this.gridSize,
            this.body[0].y * this.gridSize,
            this.gridSize,
            this.gridSize
        );
        
        // Draw snake eyes
        ctx.fillStyle = '#000000';
        const eyeSize = this.gridSize / 5;
        const eyeOffset = this.gridSize / 3;
        
        // Position eyes based on direction
        let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
        
        switch (this.direction) {
            case 'up':
                leftEyeX = this.body[0].x * this.gridSize + eyeOffset;
                leftEyeY = this.body[0].y * this.gridSize + eyeOffset;
                rightEyeX = this.body[0].x * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                rightEyeY = this.body[0].y * this.gridSize + eyeOffset;
                break;
            case 'down':
                leftEyeX = this.body[0].x * this.gridSize + eyeOffset;
                leftEyeY = this.body[0].y * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                rightEyeX = this.body[0].x * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                rightEyeY = this.body[0].y * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                break;
            case 'left':
                leftEyeX = this.body[0].x * this.gridSize + eyeOffset;
                leftEyeY = this.body[0].y * this.gridSize + eyeOffset;
                rightEyeX = this.body[0].x * this.gridSize + eyeOffset;
                rightEyeY = this.body[0].y * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                break;
            case 'right':
                leftEyeX = this.body[0].x * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                leftEyeY = this.body[0].y * this.gridSize + eyeOffset;
                rightEyeX = this.body[0].x * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                rightEyeY = this.body[0].y * this.gridSize + this.gridSize - eyeOffset - eyeSize;
                break;
        }
        
        ctx.fillRect(leftEyeX, leftEyeY, eyeSize, eyeSize);
        ctx.fillRect(rightEyeX, rightEyeY, eyeSize, eyeSize);
        
        // Draw snake body
        ctx.fillStyle = '#32a852';
        for (let i = 1; i < this.body.length; i++) {
            ctx.fillRect(
                this.body[i].x * this.gridSize,
                this.body[i].y * this.gridSize,
                this.gridSize,
                this.gridSize
            );
        }
    }
}

