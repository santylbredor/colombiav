export default class MenuScene extends Phaser.Scene {
    constructor() {
        super("MenuScene");
    }

    // =========================
    // PRELOAD
    // =========================
    preload() {
        // Carga del video de fondo
        this.load.video(
            "menuVideo",
            "assets/images/menu_bg1.mp4",
            "canplay",
            true,   // autoplay
            true    // loop
        );

        // 🎵 CARGA DE LA CANCIÓN
        // Cambia la ruta por tu archivo de audio (mp3, ogg o wav)
        this.load.audio("menuMusic", "assets/audio/dtmf.mp3");
    }

    create() {
        const { width, height } = this.scale;

        // =========================
        // 🎵 MÚSICA DE FONDO
        // =========================
        this.music = this.sound.add("menuMusic", {
            volume: 0.5,
            loop: true
        });

        // Intentar reproducir (Phaser maneja el bloqueo de audio del navegador automáticamente)
        if (!this.sound.locked) {
            this.music.play();
        } else {
            this.sound.once("unlocked", () => {
                this.music.play();
            });
        }

        // =========================
        // 🎥 VIDEO FONDO
        // =========================
        const video = this.add.video(
            width / 2,
            height / 2,
            "menuVideo"
        );

        video.setDisplaySize(width / 3, height / 3);
        video.setMute(true);
        video.play(true);

        // Si el video falla → fondo fallback
        video.on("error", () => {
            this.add.rectangle(
                width / 2,
                height / 2,
                width,
                height,
                0x000000
            );
        });

        // =========================
        // 🌑 OVERLAY
        // =========================
        this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x000000,
            0.1
        );

        // =========================
        // ▶️ BOTÓN
        // =========================
        const playButton = this.add.text(
            width / 2,
            height / 2 + 140,
            "JUGAR",
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: "42px",
                color: "#00ffff",
                stroke: "#ff00ff",
                strokeThickness: 6,
                shadow: {
                    offsetX: 0,
                    offsetY: 0,
                    color: "#ff00ff",
                    blur: 20,
                    fill: true
                }
            }
        )
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        playButton.on("pointerover", () => {
            playButton.setScale(1.1);
            playButton.setColor("#ffffff");
        });

        playButton.on("pointerout", () => {
            playButton.setScale(1);
            playButton.setColor("#00ffff");
        });

        playButton.on("pointerdown", () => {
            // 🎬 FADE OUT DE CÁMARA
            this.cameras.main.fadeOut(800, 0, 0, 0);

            // 🔊 FADE OUT DE LA MÚSICA
            this.tweens.add({
                targets: this.music,
                volume: 0,
                duration: 800
            });

            this.time.delayedCall(800, () => {
                this.music.stop(); // Detenemos la música completamente
                this.scene.start("Level1Scene");
            });
        });

        // =========================
        // 🎮 CONTROLES
        // =========================
        this.add.text(
            width / 2,
            height / 2 + 240,
            "CONTROLES\nX = SENTARSE\nESPACIO = SALTAR",
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: "14px",
                align: "center",
                color: "#ffffff",
                lineSpacing: 10
            }
        ).setOrigin(0.5);
    }
}
