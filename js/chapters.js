// Chapter Management System
class ChapterManager {
    constructor(game) {
        this.game = game;
        this.currentChapterData = null;
        this.clickableAreas = [];
        
        // Chapter data
        this.chapterData = {
            1: this.getEnglishAlphabets(),
            2: this.getTamilAlphabets(),
            3: this.getNumbers(),
            4: this.getAnimals(),
            5: this.getVehicles(),
            6: this.getMathProblems()
        };
    }

    initChapter(chapterNumber) {
        this.currentChapterData = this.chapterData[chapterNumber];
        this.game.setTotalItems(this.currentChapterData.length);
        this.showItem(0);
    }

    showItem(index) {
        if (!this.currentChapterData || index >= this.currentChapterData.length) return;
        
        const item = this.currentChapterData[index];
        const ctx = this.game.getContext();
        const canvas = this.game.getCanvas();
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.clickableAreas = [];
        
        // Render based on chapter type
        switch (this.game.currentChapter) {
            case 1:
            case 2:
                this.renderAlphabet(item, ctx, canvas);
                break;
            case 3:
                this.renderNumber(item, ctx, canvas);
                break;
            case 4:
                this.renderAnimal(item, ctx, canvas);
                break;
            case 5:
                this.renderVehicle(item, ctx, canvas);
                break;
            case 6:
                this.renderMathProblem(item, ctx, canvas);
                break;
        }
    }

    renderAlphabet(item, ctx, canvas) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Draw background gradient
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#FFE5B4');
        gradient.addColorStop(1, '#FFCCCB');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw letter
        ctx.font = `bold ${Math.min(canvas.width, canvas.height) * 0.3}px Comic Neue`;
        ctx.fillStyle = '#FF6B6B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 8;
        ctx.strokeText(item.letter, centerX, centerY - 100);
        ctx.fillText(item.letter, centerX, centerY - 100);
        
        // Add clickable area for letter
        this.clickableAreas.push({
            x: centerX - 100,
            y: centerY - 200,
            width: 200,
            height: 200,
            action: 'pronounce',
            data: item
        });
        
        // Draw word
        ctx.font = `bold ${Math.min(canvas.width, canvas.height) * 0.08}px Comic Neue`;
        ctx.fillStyle = '#333';
        ctx.fillText(item.word, centerX, centerY + 50);
        
        // Draw object representation
        this.drawObject(ctx, centerX, centerY + 150, item.object, 120);
        
        // Add clickable area for object
        this.clickableAreas.push({
            x: centerX - 60,
            y: centerY + 90,
            width: 120,
            height: 120,
            action: 'animate',
            data: item
        });
    }

    renderNumber(item, ctx, canvas) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Draw background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#E6E6FA');
        gradient.addColorStop(1, '#FFE5B4');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw number
        ctx.font = `bold ${Math.min(canvas.width, canvas.height) * 0.25}px Comic Neue`;
        ctx.fillStyle = '#FF6B6B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6;
        ctx.strokeText(item.number.toString(), centerX, centerY - 150);
        ctx.fillText(item.number.toString(), centerX, centerY - 150);
        
        // Draw counting objects
        const objectSize = 50;
        const spacing = 70;
        const cols = Math.min(5, item.number);
        const rows = Math.ceil(item.number / cols);
        const startX = centerX - (cols - 1) * spacing / 2;
        const startY = centerY - (rows - 1) * spacing / 2;
        
        for (let i = 0; i < item.number; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * spacing;
            const y = startY + row * spacing;
            
            this.drawObject(ctx, x, y, item.objects[i % item.objects.length], objectSize);
            
            // Add clickable area for each object
            this.clickableAreas.push({
                x: x - objectSize/2,
                y: y - objectSize/2,
                width: objectSize,
                height: objectSize,
                action: 'count',
                data: { index: i, item: item }
            });
        }
    }

    renderAnimal(item, ctx, canvas) {
        // Draw scene background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, item.scene.skyColor);
        gradient.addColorStop(1, item.scene.groundColor);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw scene elements
        this.drawSceneElements(ctx, canvas, item.scene);
        
        // Draw animals
        item.animals.forEach((animal, index) => {
            const x = (canvas.width / (item.animals.length + 1)) * (index + 1);
            const y = canvas.height * 0.7;
            
            this.drawAnimal(ctx, x, y, animal, 100);
            
            // Add clickable area
            this.clickableAreas.push({
                x: x - 50,
                y: y - 50,
                width: 100,
                height: 100,
                action: 'animalSound',
                data: animal
            });
        });
    }

    renderVehicle(item, ctx, canvas) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Draw background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#98FB98');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw vehicle
        this.drawVehicle(ctx, centerX, centerY, item, 150);
        
        // Draw name
        ctx.font = `bold ${Math.min(canvas.width, canvas.height) * 0.08}px Comic Neue`;
        ctx.fillStyle = '#333';
        ctx.textAlign = 'center';
        ctx.fillText(item.name, centerX, centerY + 120);
        
        // Add clickable area
        this.clickableAreas.push({
            x: centerX - 75,
            y: centerY - 75,
            width: 150,
            height: 150,
            action: 'vehicleAction',
            data: item
        });
    }

    renderMathProblem(item, ctx, canvas) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Draw background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#FFEAA7');
        gradient.addColorStop(1, '#FAB1A0');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw question
        ctx.font = `bold ${Math.min(canvas.width, canvas.height) * 0.06}px Comic Neue`;
        ctx.fillStyle = '#333';
        ctx.textAlign = 'center';
        ctx.fillText(`How many ${item.animalType}s do you see?`, centerX, 80);
        
        // Draw animals on left side with clickable areas
        const leftSide = canvas.width * 0.25;
        const animalSize = 80;
        const spacing = 90;
        const cols = Math.min(3, item.count);
        const rows = Math.ceil(item.count / cols);
        const startX = leftSide - (cols - 1) * spacing / 2;
        const startY = centerY - (rows - 1) * spacing / 2;
        
        for (let i = 0; i < item.count; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * spacing;
            const y = startY + row * spacing;
            
            this.drawAnimal(ctx, x, y, { emoji: item.animal, name: item.animalType }, animalSize);
            
            // Add clickable area for each animal
            this.clickableAreas.push({
                x: x - animalSize/2,
                y: y - animalSize/2,
                width: animalSize,
                height: animalSize,
                action: 'animalClick',
                data: { animal: item.animalType, emoji: item.animal }
            });
        }
        
        // Clear previous math button clickable areas
        this.clickableAreas = this.clickableAreas.filter(area => area.action !== 'mathAnswer');
        
        // Draw number buttons on right side with enhanced graphics
        const rightSide = canvas.width * 0.75;
        const buttonSize = 70;
        const buttonSpacing = 90;
        const buttonCols = 3;
        const buttonRows = 3;
        const buttonStartX = rightSide - (buttonCols - 1) * buttonSpacing / 2;
        const buttonStartY = centerY - (buttonRows - 1) * buttonSpacing / 2;
        
        for (let i = 1; i <= 9; i++) {
            const col = (i - 1) % buttonCols;
            const row = Math.floor((i - 1) / buttonCols);
            const x = buttonStartX + col * buttonSpacing;
            const y = buttonStartY + row * buttonSpacing;
            
            // Add clickable area first
            this.clickableAreas.push({
                x: x - buttonSize/2,
                y: y - buttonSize/2,
                width: buttonSize,
                height: buttonSize,
                action: 'mathAnswer',
                data: { number: i, correct: i === item.count, item: item }
            });
            
            // Draw enhanced button with gradient and shadow
            const buttonGradient = ctx.createLinearGradient(x - buttonSize/2, y - buttonSize/2, x + buttonSize/2, y + buttonSize/2);
            buttonGradient.addColorStop(0, '#FF9A9E');
            buttonGradient.addColorStop(1, '#FECFEF');
            
            // Shadow
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.beginPath();
            ctx.roundRect(x - buttonSize/2 + 3, y - buttonSize/2 + 3, buttonSize, buttonSize, 15);
            ctx.fill();
            
            // Button
            ctx.fillStyle = buttonGradient;
            ctx.beginPath();
            ctx.roundRect(x - buttonSize/2, y - buttonSize/2, buttonSize, buttonSize, 15);
            ctx.fill();
            
            // Button border
            ctx.strokeStyle = '#E74C3C';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Draw number
            ctx.font = `bold ${buttonSize * 0.5}px Comic Neue`;
            ctx.fillStyle = 'white';
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.strokeText(i.toString(), x, y);
            ctx.fillText(i.toString(), x, y);
        }
    }

    drawObject(ctx, x, y, objectType, size) {
        const objects = {
            'apple': '🍎', 'ball': '⚽', 'cat': '🐱', 'dog': '🐶', 'elephant': '🐘',
            'fish': '🐠', 'grapes': '🍇', 'house': '🏠', 'ice': '🧊', 'juice': '🧃',
            'kite': '🪁', 'lion': '🦁', 'moon': '🌙', 'nest': '🪺', 'orange': '🍊',
            'pizza': '🍕', 'queen': '👸', 'rabbit': '🐰', 'sun': '☀️', 'tree': '🌳',
            'umbrella': '☂️', 'violin': '🎻', 'whale': '🐋', 'xray': '🩻', 'yarn': '🧶', 'zebra': '🦓'
        };
        
        ctx.font = `${size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(objects[objectType] || '❓', x, y);
    }

    drawAnimal(ctx, x, y, animal, size = 60) {
        // Enhanced animal drawing with background and details
        const radius = size * 0.6;
        
        // Draw background circle
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, '#FFF8DC');
        gradient.addColorStop(1, '#F0E68C');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Draw animal emoji larger
        ctx.font = `${size * 1.2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(animal.emoji, x, y);
        
        // Add sparkle effect
        this.drawSparkles(ctx, x, y, radius);
    }
    
    drawSparkles(ctx, centerX, centerY, radius) {
        const sparkles = ['✨', '⭐', '💫'];
        const time = Date.now() * 0.002;
        
        for (let i = 0; i < 3; i++) {
            const angle = (i * Math.PI * 2 / 3) + time;
            const sparkleRadius = radius + 20;
            const x = centerX + Math.cos(angle) * sparkleRadius;
            const y = centerY + Math.sin(angle) * sparkleRadius;
            
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sparkles[i % sparkles.length], x, y);
        }
    }

    drawVehicle(ctx, x, y, vehicle, size = 60) {
        // Enhanced vehicle drawing with background and motion effects
        const width = size * 1.5;
        const height = size;
        
        // Draw background rectangle with gradient
        const gradient = ctx.createLinearGradient(x - width/2, y - height/2, x + width/2, y + height/2);
        gradient.addColorStop(0, '#E3F2FD');
        gradient.addColorStop(1, '#BBDEFB');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x - width/2, y - height/2, width, height, 15);
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = '#1976D2';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Add movement effect
        const time = Date.now() * 0.001;
        const offsetX = Math.sin(time + x * 0.01) * 3;
        
        // Draw vehicle emoji larger with motion
        ctx.font = `${size * 1.3}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(vehicle.emoji, x + offsetX, y);
        
        // Add motion lines
        this.drawMotionLines(ctx, x - width/2 - 10, y, offsetX);
    }
    
    drawMotionLines(ctx, x, y, offset) {
        ctx.strokeStyle = '#90CAF9';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        for (let i = 0; i < 3; i++) {
            const lineY = y + (i - 1) * 8;
            const lineLength = 15 + Math.abs(offset) * 2;
            
            ctx.beginPath();
            ctx.moveTo(x - lineLength, lineY);
            ctx.lineTo(x, lineY);
            ctx.stroke();
        }
    }

    drawSceneElements(ctx, canvas, scene) {
        // Draw clouds
        ctx.fillStyle = 'white';
        for (let i = 0; i < 3; i++) {
            const x = (canvas.width / 4) * (i + 1);
            const y = canvas.height * 0.2;
            ctx.font = '60px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('☁️', x, y);
        }
        
        // Draw sun
        ctx.font = '80px Arial';
        ctx.fillText('☀️', canvas.width * 0.9, canvas.height * 0.15);
    }

    handleClick(x, y) {
        for (const area of this.clickableAreas) {
            if (x >= area.x && x <= area.x + area.width &&
                y >= area.y && y <= area.y + area.height) {
                this.handleAction(area.action, area.data, x, y);
                break;
            }
        }
    }


    handleAction(action, data, x, y) {
        const audioManager = this.game.getAudioManager();
        
        switch (action) {
            case 'pronounce':
                audioManager.pronounce(data.letter, this.game.getCurrentLanguage());
                this.game.createParticleEffect(x, y, 'star');
                break;
                
            case 'animate':
                this.game.createParticleEffect(x, y, 'heart');
                audioManager.playSound('click');
                break;
                
            case 'count':
                audioManager.pronounce((data.index + 1).toString(), 'english');
                this.game.createParticleEffect(x, y, 'number');
                break;
                
            case 'animalSound':
                audioManager.playAnimalSound(data.name);
                audioManager.pronounce(data.name, this.game.getCurrentLanguage());
                this.game.createParticleEffect(x, y, 'paw');
                break;
                
            case 'animalClick':
                audioManager.playAnimalSound(data.animal);
                audioManager.pronounce(data.animal, this.game.getCurrentLanguage());
                this.game.createParticleEffect(x, y, 'paw');
                break;
                
            case 'vehicleAction':
                audioManager.pronounce(data.name, this.game.getCurrentLanguage());
                this.game.createParticleEffect(x, y, 'speed');
                break;
                
            case 'mathAnswer':
                if (data.correct) {
                    this.showFeedbackPopup('Correct! Well done!', 'success', x, y);
                    audioManager.playSound('success');
                    this.game.createParticleEffect(x, y, 'star');
                    setTimeout(() => {
                        this.game.nextItem();
                    }, 2000);
                } else {
                    this.showFeedbackPopup('Try again!', 'error', x, y);
                    audioManager.playSound('error');
                    this.game.createParticleEffect(x, y, 'wrong');
                }
                break;
        }
    }

    showFeedbackPopup(message, type, x, y) {
        const canvas = this.game.getCanvas();
        const ctx = this.game.getContext();
        
        // Create popup overlay
        const popup = {
            message: message,
            type: type,
            x: x,
            y: y,
            startTime: Date.now(),
            duration: 2000
        };
        
        this.renderFeedbackPopup(popup, ctx, canvas);
    }
    
    renderFeedbackPopup(popup, ctx, canvas) {
        const elapsed = Date.now() - popup.startTime;
        const progress = elapsed / popup.duration;
        
        if (progress >= 1) return;
        
        // Calculate popup position and size
        const popupWidth = 300;
        const popupHeight = 100;
        const popupX = Math.max(50, Math.min(popup.x - popupWidth/2, canvas.width - popupWidth - 50));
        const popupY = Math.max(50, popup.y - 150);
        
        // Animate scale
        const scale = progress < 0.2 ? progress * 5 : 1;
        
        ctx.save();
        ctx.translate(popupX + popupWidth/2, popupY + popupHeight/2);
        ctx.scale(scale, scale);
        
        // Draw popup background
        const bgColor = popup.type === 'success' ? '#2ECC71' : '#E74C3C';
        const gradient = ctx.createLinearGradient(-popupWidth/2, -popupHeight/2, popupWidth/2, popupHeight/2);
        gradient.addColorStop(0, bgColor);
        gradient.addColorStop(1, popup.type === 'success' ? '#27AE60' : '#C0392B');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(-popupWidth/2, -popupHeight/2, popupWidth, popupHeight, 20);
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 4;
        ctx.stroke();
        
        // Draw message
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px Comic Neue';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(popup.message, 0, 0);
        
        // Draw icon
        const icon = popup.type === 'success' ? '✓' : '✗';
        ctx.font = 'bold 36px Arial';
        ctx.fillText(icon, 0, -30);
        
        ctx.restore();
        
        // Schedule next frame if still animating
        if (progress < 1) {
            requestAnimationFrame(() => this.renderFeedbackPopup(popup, ctx, canvas));
        }
    }

    updateLanguage(language) {
        // Refresh current item with new language
        this.showItem(this.game.getCurrentItem());
    }

    // Data generators
    getEnglishAlphabets() {
        const alphabets = [
            { letter: 'A', word: 'Apple', object: 'apple' },
            { letter: 'B', word: 'Ball', object: 'ball' },
            { letter: 'C', word: 'Cat', object: 'cat' },
            { letter: 'D', word: 'Dog', object: 'dog' },
            { letter: 'E', word: 'Elephant', object: 'elephant' },
            { letter: 'F', word: 'Fish', object: 'fish' },
            { letter: 'G', word: 'Grapes', object: 'grapes' },
            { letter: 'H', word: 'House', object: 'house' },
            { letter: 'I', word: 'Ice', object: 'ice' },
            { letter: 'J', word: 'Juice', object: 'juice' },
            { letter: 'K', word: 'Kite', object: 'kite' },
            { letter: 'L', word: 'Lion', object: 'lion' },
            { letter: 'M', word: 'Moon', object: 'moon' },
            { letter: 'N', word: 'Nest', object: 'nest' },
            { letter: 'O', word: 'Orange', object: 'orange' },
            { letter: 'P', word: 'Pizza', object: 'pizza' },
            { letter: 'Q', word: 'Queen', object: 'queen' },
            { letter: 'R', word: 'Rabbit', object: 'rabbit' },
            { letter: 'S', word: 'Sun', object: 'sun' },
            { letter: 'T', word: 'Tree', object: 'tree' },
            { letter: 'U', word: 'Umbrella', object: 'umbrella' },
            { letter: 'V', word: 'Violin', object: 'violin' },
            { letter: 'W', word: 'Whale', object: 'whale' },
            { letter: 'X', word: 'X-ray', object: 'xray' },
            { letter: 'Y', word: 'Yarn', object: 'yarn' },
            { letter: 'Z', word: 'Zebra', object: 'zebra' }
        ];
        return alphabets;
    }

    getTamilAlphabets() {
        const tamilAlphabets = [
            { letter: 'அ', word: 'அன்னம்', object: 'apple' },
            { letter: 'ஆ', word: 'ஆடு', object: 'cat' },
            { letter: 'இ', word: 'இலை', object: 'tree' },
            { letter: 'ஈ', word: 'ஈ', object: 'fish' },
            { letter: 'உ', word: 'உயில்', object: 'house' },
            { letter: 'ஊ', word: 'ஊர்', object: 'house' },
            { letter: 'எ', word: 'எலி', object: 'cat' },
            { letter: 'ஏ', word: 'ஏணி', object: 'house' },
            { letter: 'ஐ', word: 'ஐந்து', object: 'ball' },
            { letter: 'ஒ', word: 'ஒட்டகம்', object: 'elephant' },
            { letter: 'ஓ', word: 'ஓடம்', object: 'fish' },
            { letter: 'ஔ', word: 'ஔடதம்', object: 'house' }
        ];
        return tamilAlphabets;
    }

    getNumbers() {
        const numbers = [];
        const objectTypes = ['apple', 'ball', 'cat', 'dog', 'fish', 'grapes'];
        
        for (let i = 1; i <= 20; i++) {
            const objects = [];
            for (let j = 0; j < i; j++) {
                objects.push(objectTypes[j % objectTypes.length]);
            }
            numbers.push({
                number: i,
                objects: objects
            });
        }
        return numbers;
    }

    getAnimals() {
        return [
            {
                scene: { skyColor: '#87CEEB', groundColor: '#90EE90' },
                animals: [
                    { emoji: '🐱', name: 'cat', sound: 'meow' },
                    { emoji: '🐶', name: 'dog', sound: 'woof' },
                    { emoji: '🐰', name: 'rabbit', sound: 'squeak' }
                ]
            },
            {
                scene: { skyColor: '#FFE4B5', groundColor: '#DEB887' },
                animals: [
                    { emoji: '🦁', name: 'lion', sound: 'roar' },
                    { emoji: '🐘', name: 'elephant', sound: 'trumpet' },
                    { emoji: '🦒', name: 'giraffe', sound: 'hum' }
                ]
            },
            {
                scene: { skyColor: '#B0E0E6', groundColor: '#4682B4' },
                animals: [
                    { emoji: '🐠', name: 'fish', sound: 'bubble' },
                    { emoji: '🐋', name: 'whale', sound: 'whale' },
                    { emoji: '🐙', name: 'octopus', sound: 'splash' }
                ]
            }
        ];
    }

    getVehicles() {
        return [
            { emoji: '🚗', name: 'car', action: 'drive' },
            { emoji: '🚌', name: 'bus', action: 'drive' },
            { emoji: '🚂', name: 'train', action: 'choo' },
            { emoji: '✈️', name: 'airplane', action: 'fly' },
            { emoji: '🚁', name: 'helicopter', action: 'hover' },
            { emoji: '🚢', name: 'ship', action: 'sail' },
            { emoji: '🚲', name: 'bicycle', action: 'pedal' },
            { emoji: '🛴', name: 'scooter', action: 'roll' }
        ];
    }

    getMathProblems() {
        const animals = [
            { emoji: '🐵', name: 'monkey' },
            { emoji: '🐱', name: 'cat' },
            { emoji: '🐶', name: 'dog' },
            { emoji: '🐰', name: 'rabbit' },
            { emoji: '🐸', name: 'frog' },
            { emoji: '🦆', name: 'duck' },
            { emoji: '🐷', name: 'pig' },
            { emoji: '🐮', name: 'cow' }
        ];
        
        const problems = [];
        for (let i = 0; i < 20; i++) {
            const animal = animals[i % animals.length];
            const count = Math.floor(Math.random() * 9) + 1;
            problems.push({
                animal: animal.emoji,
                animalType: animal.name,
                count: count
            });
        }
        return problems;
    }
}