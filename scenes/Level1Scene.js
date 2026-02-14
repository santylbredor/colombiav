export default class Level1Scene extends Phaser.Scene {

    constructor() {
        super("Level1Scene");
    }

    preload() {

        this.load.image(
            'bg_level1',
            'assets/images/bg12.png'
        );

        // ===== SPRITES PERSONAJES =====
        this.load.spritesheet('player',
            'assets/images/joven.png',
            { frameWidth: 64, frameHeight: 64 }
        );

        this.load.spritesheet('npc1',
            'assets/images/afro_08.png',
            { frameWidth: 64, frameHeight: 64 }
        );

        this.load.spritesheet('npc2',
            'assets/images/indigena.png',
            { frameWidth: 64, frameHeight: 64 }
        );

        this.load.spritesheet('npc3',
            'assets/images/anciano.png',
            { frameWidth: 64, frameHeight: 64 }
        );

        // ===== SILLA PLACEHOLDER =====
        this.load.image(
            'chair_front',
            'assets/images/chair_front.png'
        );

        this.load.image(
            'chair_side',
            'assets/images/chair_side.png'
        );

        this.load.image(
            'chair_back',
            'assets/images/chair_back.png'
        );

        // ===== AUDIO (PLACEHOLDERS) =====
        this.load.audio(
            'levelMusic',
            'assets/audio/level1.mp3'
        );

        this.load.audio(
            'lose',
            'assets/audio/lose.mp3'
        );
    }

    create() {

        // ===== UI SCORE =====
        this.scoreText = this.add.text(
            20,
            20,
            'SCORE: 0000',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '32px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 6
            }
        );

        // Fijo en pantalla
        this.scoreText.setScrollFactor(0);

        // Profundidad alta para que esté sobre todo
        this.scoreText.setDepth(2000);
        // ===== UI LEVEL =====
        this.levelText = this.add.text(
            this.scale.width - 20,
            20,
            'LEVEL 1',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '28px',
                color: '#00ffff',
                stroke: '#000000',
                strokeThickness: 6
            }
        )
            .setOrigin(1, 0); // Alinear a la derecha

        this.levelText.setScrollFactor(0);
        this.levelText.setDepth(2000);
        // ===== UI INSTRUCCIONES =====
        this.instructions = this.add.text(
            this.scale.width / 2,
            150,
            'PRESIONA X PARA SENTARTE\n ESPACIO PARA SALTAR',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '20px',
                color: '#ffff00',
                stroke: '#000000',
                strokeThickness: 6,
                align: 'center'

            }
        )
            .setOrigin(0.5);

        this.instructions.setScrollFactor(0);
        this.instructions.setDepth(2000);

        this.tweens.add({
            targets: this.instructions,
            scale: 1.05,
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // ===== SCORE DATA =====
        this.score = 0;
        this.scoreTimer = this.time.addEvent({
            delay: 2000, // 5 segundos
            loop: true,
            callback: () => {

                this.score += 1;

                // Actualizar texto con padding arcade
                this.scoreText.setText(
                    'SCORE: ' +
                    this.score.toString().padStart(4, '0')
                );
            }
        });


        // ===== FONDO DECORATIVO =====
        const { width, height } = this.scale;

        this.background = this.add.image(
            width / 2,
            height / 2,
            'bg_level1'
        );

        // Ajustar a pantalla completa
        this.background.setDisplaySize(width, height);

        // Mandarlo al fondo de todo
        this.background.setDepth(-1000);

        // ===== FADE IN =====
        this.cameras.main.fadeIn(1000, 0, 0, 0);

        // ===== MÚSICA =====
        this.music = this.sound.add(
            'levelMusic',
            { loop: true, volume: 0.45 }
        );
        this.music.play();

        // ===== SILLAS =====

        // ===== CENTRO ORBITAL =====
        this.orbitCenter = {
            x: 750, // ← antes era 500
            y: 450
        };

        this.chairs = [
            {
                x: this.orbitCenter.x - 150,
                y: this.orbitCenter.y - 30,
                occupied: false,
                texture: 'chair_back'   // ← antes chair_left
            },
            {
                x: this.orbitCenter.x + 50,
                y: this.orbitCenter.y,
                occupied: false,
                texture: 'chair_side'
            },
            {
                x: this.orbitCenter.x - 50,
                y: this.orbitCenter.y + 100,
                occupied: false,
                texture: 'chair_front'   // ← antes chair_right
            }
        ];



        this.chairs.forEach(chair => {

            chair.sprite = this.add.image(
                chair.x,
                chair.y,
                chair.texture
            );

            // Profundidad isométrica
            chair.sprite.setDepth(chair.y);

        });



        // ===== PERSONAJES =====
        this.characters = [];

        this.player = this.createCharacter(
            'player',
            true
        );

        this.npc1 = this.createCharacter('npc1');
        this.npc2 = this.createCharacter('npc2');
        this.npc3 = this.createCharacter('npc3');

        this.characters.push(
            this.player,
            this.npc1,
            this.npc2,
            this.npc3
        );

        // ===== INPUT =====
        this.keyX = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.X
        );

        this.keySpace = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        );

        this.musicStopped = false;
    }

    // =====================================================
    // CREAR PERSONAJE + ANIMACIONES
    // =====================================================
    createCharacter(key, isPlayer = false) {

        let sprite = this.add.sprite(500, 350, key);
        sprite.setScale(1.8);

        // Evitar duplicar animaciones
        if (!this.anims.exists(key + '_walk')) {
            this.anims.create({
                key: key + '_walk',
                frames: this.anims.generateFrameNumbers(
                    key,
                    { start: 0, end: 1 }
                ),
                frameRate: 4,
                repeat: -1
            });
        }

        if (!this.anims.exists(key + '_sit')) {
            this.anims.create({
                key: key + '_sit',
                frames: [{ key: key, frame: 2 }],
                frameRate: 1
            });
        }

        sprite.play(key + '_walk');

        // Movimiento orbital ovalado
        sprite.orbitAngle =
            Phaser.Math.Between(0, 360);

        sprite.orbitSpeed =
            Phaser.Math.FloatBetween(0.5, 1);

        sprite.isPlayer = isPlayer;
        sprite.isSitting = false;
        sprite.isFalling = false;
        sprite.jumpOffset = 0;
        sprite.isJumping = false;

        return sprite;

    }

    // =====================================================
    // UPDATE LOOP
    // =====================================================
    update() {


        if (this.playerLost) {
            return;
        }
        // ===== SALTO FEEDBACK =====
        if (
            Phaser.Input.Keyboard.JustDown(this.keySpace) &&
            !this.player.isJumping
        ) {
            this.player.isJumping = true;

            this.tweens.add({
                targets: this.player,
                jumpOffset: -80,
                duration: 150,
                yoyo: true,
                ease: 'Quad.easeOut',
                onComplete: () => {
                    this.player.isJumping = false;
                }
            });
            this.tweens.add({
                targets: this.player,
                scaleY: 0.8,
                duration: 80,
                yoyo: true
            })
        }

        // ===== DETENER MÚSICA =====
        if (
            Phaser.Input.Keyboard.JustDown(this.keyX) &&
            !this.musicStopped
        ) {
            this.musicStopped = true;
            this.handleChairs();
        }

        // ===== MOVIMIENTO AUTOMÁTICO =====
        this.characters.forEach(char => {

            if (char.isSitting || char.isFalling) return;

            char.orbitAngle += char.orbitSpeed;

            let rad =
                Phaser.Math.DegToRad(char.orbitAngle);

            // ===== POSICIÓN ELÍPTICA =====
            let cos = Math.cos(rad);
            let sin = Math.sin(rad);

            char.x =
                this.orbitCenter.x - 50 +
                cos * 150;

            char.y =
                this.orbitCenter.y + 20 +
                sin * 100 +
                char.jumpOffset;

            // ===== DEPTH ISOMÉTRICO =====
            char.setDepth(char.y);

            // ===== FLIP 3D ORBITAL =====
            if (cos < -0.05) {
                char.setFlipX(true);
            }
            else if (cos > 0.05) {
                char.setFlipX(false);
            }

        });

    }

    // =====================================================
    // LÓGICA DE SILLAS
    // =====================================================
    handleChairs() {

        // Detener música + sonido derrota
        if (this.music) {
            this.music.stop();
        }

        this.sound.play('lose');

        // NPCs se sientan
        this.characters.forEach(char => {

            if (char.isPlayer) return;

            let chair =
                this.getNearestFreeChair(char);

            if (chair) {
                chair.occupied = true;
                this.moveToChair(char, chair);
            }
        });

        // Jugador intenta pero pierde
        // Animación de derrota estilo Mario
        this.time.delayedCall(400, () => {
            this.playMarioLoseAnimation();
        });

        // Transición dramática
        this.time.delayedCall(4200, () => {
            this.transitionToNextLevel();
        });
    }

    // =====================================================
    // SILLA MÁS CERCANA
    // =====================================================
    getNearestFreeChair(character) {

        let free =
            this.chairs.filter(c => !c.occupied);

        if (free.length === 0) return null;

        free.sort((a, b) => {

            let da =
                Phaser.Math.Distance.Between(
                    character.x,
                    character.y,
                    a.x,
                    a.y
                );

            let db =
                Phaser.Math.Distance.Between(
                    character.x,
                    character.y,
                    b.x,
                    b.y
                );

            return da - db;
        });

        return free[0];
    }

    // =====================================================
    // MOVER A SILLA
    // =====================================================
    moveToChair(character, chair) {

        character.isSitting = true;

        this.tweens.add({
            targets: character,
            x: chair.x,
            y: chair.y - 10, // 👈 ajuste visual
            duration: 600,
            ease: 'Quad.easeOut',

            onComplete: () => {

                // Animación sentado
                character.play(
                    character.texture.key + '_sit'
                );

                // 👇 DEPTH CORREGIDO
                character.setDepth(
                    chair.sprite.depth + 1
                );
            }
        });
    }

    playMarioLoseAnimation() {

        this.playerLost = true;

        // Detener animaciones
        this.player.anims.stop();

        // Marcar estado de caída
        this.player.isFalling = true;

        // Guardar posición inicial
        let startY = this.player.y;

        // Pequeño salto inicial
        this.tweens.add({
            targets: this.player,
            y: startY - 120,
            duration: 300,
            ease: 'Quad.easeOut',
            onComplete: () => {

                // Caída fuera de pantalla
                this.tweens.add({
                    targets: this.player,
                    y: 900, // FUERA DEL CANVAS
                    duration: 1400,
                    ease: 'Quad.easeIn'
                });
            }
        });

        // Zoom dramático leve
        this.cameras.main.zoomTo(1.05, 800);
    }


    // =====================================================
    // TRANSICIÓN
    // =====================================================
    transitionToNextLevel() {

        this.cameras.main.fadeOut(
            1500, 0, 0, 0
        );

        this.time.delayedCall(1500, () => {
            this.scene.start('Level2Scene');
        });
    }
}

