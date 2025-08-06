// Core Game Logic and Utilities
class GameEngine {
    constructor() {
        this.state = {
            currentChapter: 1,
            currentItem: 0,
            score: 0,
            totalCorrect: 0,
            totalAttempts: 0,
            language: 'english',
            soundEnabled: true,
            achievements: [],
            progress: {}
        };
        
        this.achievements = [
            { id: 'first_letter', name: 'First Letter!', description: 'Learned your first letter', icon: '🔤' },
            { id: 'alphabet_master', name: 'Alphabet Master', description: 'Completed all alphabets', icon: '🎓' },
            { id: 'counting_star', name: 'Counting Star', description: 'Counted to 20', icon: '⭐' },
            { id: 'animal_friend', name: 'Animal Friend', description: 'Met all the animals', icon: '🐾' },
            { id: 'math_genius', name: 'Math Genius', description: 'Solved 10 math problems', icon: '🧮' },
            { id: 'explorer', name: 'Explorer', description: 'Visited all chapters', icon: '🗺️' }
        ];
        
        this.loadProgress();
    }

    saveProgress() {
        try {
            localStorage.setItem('littleLearnerProgress', JSON.stringify(this.state));
        } catch (error) {
            console.warn('Could not save progress:', error);
        }
    }

    loadProgress() {
        try {
            const saved = localStorage.getItem('littleLearnerProgress');
            if (saved) {
                const savedState = JSON.parse(saved);
                this.state = { ...this.state, ...savedState };
            }
        } catch (error) {
            console.warn('Could not load progress:', error);
        }
    }

    updateProgress(chapter, item, correct = false) {
        if (!this.state.progress[chapter]) {
            this.state.progress[chapter] = { completed: [], bestScore: 0 };
        }
        
        if (!this.state.progress[chapter].completed.includes(item)) {
            this.state.progress[chapter].completed.push(item);
        }
        
        if (correct) {
            this.state.totalCorrect++;
            this.state.score += 10;
        }
        
        this.state.totalAttempts++;
        this.checkAchievements(chapter, item, correct);
        this.saveProgress();
    }

    checkAchievements(chapter, item, correct) {
        const newAchievements = [];
        
        // First letter achievement
        if (chapter === 1 && item === 0 && !this.hasAchievement('first_letter')) {
            this.unlockAchievement('first_letter');
            newAchievements.push('first_letter');
        }
        
        // Alphabet master
        if (chapter === 1 && this.getChapterProgress(1) === 26 && !this.hasAchievement('alphabet_master')) {
            this.unlockAchievement('alphabet_master');
            newAchievements.push('alphabet_master');
        }
        
        // Counting star
        if (chapter === 3 && this.getChapterProgress(3) === 20 && !this.hasAchievement('counting_star')) {
            this.unlockAchievement('counting_star');
            newAchievements.push('counting_star');
        }
        
        // Math genius
        if (chapter === 6 && this.state.totalCorrect >= 10 && !this.hasAchievement('math_genius')) {
            this.unlockAchievement('math_genius');
            newAchievements.push('math_genius');
        }
        
        // Explorer
        const visitedChapters = Object.keys(this.state.progress).length;
        if (visitedChapters >= 6 && !this.hasAchievement('explorer')) {
            this.unlockAchievement('explorer');
            newAchievements.push('explorer');
        }
        
        return newAchievements;
    }

    unlockAchievement(achievementId) {
        if (!this.state.achievements.includes(achievementId)) {
            this.state.achievements.push(achievementId);
        }
    }

    hasAchievement(achievementId) {
        return this.state.achievements.includes(achievementId);
    }

    getChapterProgress(chapter) {
        if (!this.state.progress[chapter]) return 0;
        return this.state.progress[chapter].completed.length;
    }

    getOverallProgress() {
        const totalItems = 26 + 12 + 20 + 9 + 8 + 20; // Total items across all chapters
        let completedItems = 0;
        
        Object.values(this.state.progress).forEach(chapter => {
            completedItems += chapter.completed.length;
        });
        
        return Math.round((completedItems / totalItems) * 100);
    }

    resetProgress() {
        this.state = {
            currentChapter: 1,
            currentItem: 0,
            score: 0,
            totalCorrect: 0,
            totalAttempts: 0,
            language: 'english',
            soundEnabled: true,
            achievements: [],
            progress: {}
        };
        this.saveProgress();
    }
}

// Utility Functions
class GameUtils {
    static getRandomColor() {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
            '#DDA0DD', '#98FB98', '#F0E68C', '#FFB6C1', '#87CEEB'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    static getRandomEmoji(category = 'happy') {
        const emojiSets = {
            happy: ['😊', '😄', '🥳', '🎉', '✨', '🌟', '💫', '🎈'],
            animals: ['🐱', '🐶', '🐰', '🐸', '🦆', '🐷', '🐮', '🐵'],
            nature: ['🌸', '🌺', '🌻', '🌷', '🌹', '🌼', '🍀', '🌿'],
            food: ['🍎', '🍌', '🍇', '🍓', '🍒', '🥕', '🌽', '🥦']
        };
        
        const emojis = emojiSets[category] || emojiSets.happy;
        return emojis[Math.floor(Math.random() * emojis.length)];
    }

    static formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    static createGradient(ctx, x1, y1, x2, y2, colors) {
        const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
        colors.forEach((color, index) => {
            gradient.addColorStop(index / (colors.length - 1), color);
        });
        return gradient;
    }

    static drawRoundedRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    static isPointInRect(px, py, x, y, width, height) {
        return px >= x && px <= x + width && py >= y && py <= y + height;
    }

    static isPointInCircle(px, py, cx, cy, radius) {
        const dx = px - cx;
        const dy = py - cy;
        return (dx * dx + dy * dy) <= (radius * radius);
    }

    static lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    static easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    static easeOutBounce(t) {
        if (t < 1 / 2.75) {
            return 7.5625 * t * t;
        } else if (t < 2 / 2.75) {
            return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
        } else if (t < 2.5 / 2.75) {
            return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
        } else {
            return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
        }
    }

    static shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    static getDeviceType() {
        const userAgent = navigator.userAgent.toLowerCase();
        const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/.test(userAgent);
        const isTablet = /ipad|android(?!.*mobile)/.test(userAgent);
        
        if (isTablet) return 'tablet';
        if (isMobile) return 'mobile';
        return 'desktop';
    }

    static isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    static vibrate(pattern = [100]) {
        if ('vibrate' in navigator && GameUtils.isTouchDevice()) {
            navigator.vibrate(pattern);
        }
    }

    static preloadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

// Performance Monitor
class PerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 60;
        this.frameTime = 0;
        this.isMonitoring = false;
    }

    start() {
        this.isMonitoring = true;
        this.lastTime = performance.now();
        this.frameCount = 0;
    }

    update() {
        if (!this.isMonitoring) return;
        
        const currentTime = performance.now();
        this.frameTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        this.frameCount++;
        
        // Calculate FPS every 60 frames
        if (this.frameCount % 60 === 0) {
            this.fps = Math.round(1000 / this.frameTime);
        }
    }

    getFPS() {
        return this.fps;
    }

    getFrameTime() {
        return this.frameTime;
    }

    isPerformanceGood() {
        return this.fps >= 30; // Consider 30+ FPS as good performance
    }
}

// Input Manager
class InputManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.isPressed = false;
        this.lastTap = 0;
        this.tapCount = 0;
        this.currentTouch = null;
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.handleStart(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleEnd(e));
        
        // Touch events
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleStart(e.touches[0]);
        }, { passive: false });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (e.touches[0]) {
                this.handleMove(e.touches[0]);
            }
        }, { passive: false });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.handleEnd(this.currentTouch);
        }, { passive: false });
    }

    handleStart(event) {
        this.isPressed = true;
        this.currentTouch = {
            x: this.getCanvasX(event.clientX),
            y: this.getCanvasY(event.clientY)
        };
        
        // Detect double tap
        const currentTime = Date.now();
        if (currentTime - this.lastTap < 300) {
            this.tapCount++;
        } else {
            this.tapCount = 1;
        }
        this.lastTap = currentTime;
    }

    handleMove(event) {
        if (this.isPressed && this.currentTouch) {
            this.currentTouch.x = this.getCanvasX(event.clientX);
            this.currentTouch.y = this.getCanvasY(event.clientY);
        }
    }

    handleEnd(event) {
        this.isPressed = false;
        this.currentTouch = null;
    }

    getCanvasX(clientX) {
        const rect = this.canvas.getBoundingClientRect();
        return (clientX - rect.left) * (this.canvas.width / rect.width);
    }

    getCanvasY(clientY) {
        const rect = this.canvas.getBoundingClientRect();
        return (clientY - rect.top) * (this.canvas.height / rect.height);
    }

    isDoubleTap() {
        return this.tapCount >= 2;
    }

    getCurrentTouch() {
        return this.currentTouch;
    }
}

// Accessibility Helper
class AccessibilityHelper {
    constructor() {
        this.announcements = [];
        this.setupARIA();
    }

    setupARIA() {
        // Create live region for screen reader announcements
        this.liveRegion = document.createElement('div');
        this.liveRegion.setAttribute('aria-live', 'polite');
        this.liveRegion.setAttribute('aria-atomic', 'true');
        this.liveRegion.style.position = 'absolute';
        this.liveRegion.style.left = '-10000px';
        this.liveRegion.style.width = '1px';
        this.liveRegion.style.height = '1px';
        this.liveRegion.style.overflow = 'hidden';
        document.body.appendChild(this.liveRegion);
    }

    announce(message, priority = 'polite') {
        this.liveRegion.setAttribute('aria-live', priority);
        this.liveRegion.textContent = message;
        
        // Clear after announcement
        setTimeout(() => {
            this.liveRegion.textContent = '';
        }, 1000);
    }

    setFocus(element) {
        if (element && element.focus) {
            element.focus();
        }
    }

    addKeyboardNavigation(elements, onSelect) {
        let currentIndex = 0;
        
        const handleKeyDown = (e) => {
            switch (e.key) {
                case 'ArrowRight':
                case 'ArrowDown':
                    e.preventDefault();
                    currentIndex = (currentIndex + 1) % elements.length;
                    this.highlightElement(elements[currentIndex]);
                    break;
                    
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    currentIndex = (currentIndex - 1 + elements.length) % elements.length;
                    this.highlightElement(elements[currentIndex]);
                    break;
                    
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    if (onSelect) {
                        onSelect(elements[currentIndex], currentIndex);
                    }
                    break;
            }
        };
        
        document.addEventListener('keydown', handleKeyDown);
        
        // Initial highlight
        if (elements.length > 0) {
            this.highlightElement(elements[0]);
        }
        
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }

    highlightElement(element) {
        // Remove previous highlights
        document.querySelectorAll('.keyboard-focus').forEach(el => {
            el.classList.remove('keyboard-focus');
        });
        
        // Add highlight to current element
        if (element) {
            element.classList.add('keyboard-focus');
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        GameEngine,
        GameUtils,
        PerformanceMonitor,
        InputManager,
        AccessibilityHelper
    };
}