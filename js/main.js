// Main Game Controller
class LittleLearnerGame {
    constructor() {
        this.currentScreen = 'loading';
        this.currentChapter = 1;
        this.currentLanguage = 'english';
        this.currentItem = 0;
        this.totalItems = 0;
        this.canvas = null;
        this.ctx = null;
        this.audioManager = null;
        this.animationManager = null;
        this.chapters = null;
        
        this.init();
    }

    async init() {
        // Initialize canvas
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Add roundRect polyfill for older browsers
        if (!this.ctx.roundRect) {
            this.ctx.roundRect = function(x, y, width, height, radius) {
                this.beginPath();
                this.moveTo(x + radius, y);
                this.lineTo(x + width - radius, y);
                this.quadraticCurveTo(x + width, y, x + width, y + radius);
                this.lineTo(x + width, y + height - radius);
                this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
                this.lineTo(x + radius, y + height);
                this.quadraticCurveTo(x, y + height, x, y + height - radius);
                this.lineTo(x, y + radius);
                this.quadraticCurveTo(x, y, x + radius, y);
                this.closePath();
            };
        }
        
        this.resizeCanvas();
        
        // Initialize managers
        this.audioManager = new AudioManager();
        this.animationManager = new AnimationManager(this.canvas, this.ctx);
        this.chapters = new ChapterManager(this);
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start loading sequence
        await this.loadAssets();
        
        // Show main menu after loading
        setTimeout(() => {
            this.showScreen('mainMenu');
        }, 2000);
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Language toggle
        document.getElementById('langEnglish').addEventListener('click', () => {
            this.setLanguage('english');
        });
        
        document.getElementById('langTamil').addEventListener('click', () => {
            this.setLanguage('tamil');
        });
        
        // Chapter selection
        document.querySelectorAll('.chapter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chapter = parseInt(e.currentTarget.dataset.chapter);
                this.startChapter(chapter);
            });
        });
        
        // Navigation buttons
        document.getElementById('homeBtn').addEventListener('click', () => {
            this.showScreen('mainMenu');
        });
        
        document.getElementById('prevBtn').addEventListener('click', () => {
            this.previousItem();
        });
        
        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextItem();
        });
        
        // Touch and click events for canvas
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const clickEvent = new MouseEvent('click', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.canvas.dispatchEvent(clickEvent);
        });
    }

    resizeCanvas() {
        const container = document.querySelector('.game-content');
        if (container) {
            this.canvas.width = container.clientWidth;
            this.canvas.height = container.clientHeight;
        }
    }

    async loadAssets() {
        // Simulate loading time and preload audio
        return new Promise(resolve => {
            let loadedCount = 0;
            const totalAssets = 5;
            
            const checkLoaded = () => {
                loadedCount++;
                if (loadedCount >= totalAssets) {
                    resolve();
                }
            };
            
            // Simulate asset loading
            for (let i = 0; i < totalAssets; i++) {
                setTimeout(checkLoaded, 200 * (i + 1));
            }
        });
    }

    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        document.getElementById(screenName).classList.add('active');
        this.currentScreen = screenName;
        
        // Start background music if entering game
        if (screenName === 'gameScreen') {
            this.audioManager.playBackgroundMusic();
        }
    }

    setLanguage(language) {
        this.currentLanguage = language;
        
        // Update UI
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        if (language === 'english') {
            document.getElementById('langEnglish').classList.add('active');
        } else {
            document.getElementById('langTamil').classList.add('active');
        }
        
        // Update current chapter if in game
        if (this.currentScreen === 'gameScreen') {
            this.chapters.updateLanguage(language);
        }
    }

    startChapter(chapterNumber) {
        this.currentChapter = chapterNumber;
        this.currentItem = 0;
        
        // Update chapter title
        const chapterTitles = {
            1: 'English Alphabets',
            2: 'Tamil Alphabets', 
            3: 'Numbers 1-20',
            4: 'Animals',
            5: 'Vehicles & Things',
            6: 'Baby Maths'
        };
        
        document.getElementById('chapterTitle').textContent = 
            `Chapter ${chapterNumber}: ${chapterTitles[chapterNumber]}`;
        
        // Initialize chapter
        this.chapters.initChapter(chapterNumber);
        this.updateProgress();
        this.updateNavigation();
        
        // Show game screen
        this.showScreen('gameScreen');
        
        // Play chapter start sound
        this.audioManager.playSound('click');
    }

    nextItem() {
        if (this.currentItem < this.totalItems - 1) {
            this.currentItem++;
            this.chapters.showItem(this.currentItem);
            this.updateProgress();
            this.updateNavigation();
            this.audioManager.playSound('click');
        }
    }

    previousItem() {
        if (this.currentItem > 0) {
            this.currentItem--;
            this.chapters.showItem(this.currentItem);
            this.updateProgress();
            this.updateNavigation();
            this.audioManager.playSound('click');
        }
    }

    updateProgress() {
        const progress = this.totalItems > 0 ? ((this.currentItem + 1) / this.totalItems) * 100 : 0;
        document.getElementById('progressFill').style.width = `${progress}%`;
    }

    updateNavigation() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        prevBtn.disabled = this.currentItem === 0;
        nextBtn.disabled = this.currentItem === this.totalItems - 1;
    }

    handleCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Scale coordinates to canvas size
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const canvasX = x * scaleX;
        const canvasY = y * scaleY;
        
        // Pass click to current chapter
        this.chapters.handleClick(canvasX, canvasY);
    }

    createParticleEffect(x, y, type = 'star') {
        this.animationManager.createParticles(x, y, type);
    }

    playSuccessAnimation() {
        this.animationManager.playSuccessAnimation();
        this.audioManager.playSound('success');
    }

    setTotalItems(count) {
        this.totalItems = count;
        this.updateProgress();
        this.updateNavigation();
    }

    getCurrentItem() {
        return this.currentItem;
    }

    getCurrentLanguage() {
        return this.currentLanguage;
    }

    getCanvas() {
        return this.canvas;
    }

    getContext() {
        return this.ctx;
    }

    getAudioManager() {
        return this.audioManager;
    }

    getAnimationManager() {
        return this.animationManager;
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.game = new LittleLearnerGame();
});

// Prevent context menu on touch devices
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Prevent zoom on double tap
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Prevent scrolling
document.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });