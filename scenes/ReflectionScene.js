export default class ReflectionScene extends Phaser.Scene {

    constructor() {
        super("ReflectionScene");
    }

    preload() {

        // Tipografía arcade (asegúrate de tenerla cargada vía CSS)
        // Chairs reutilizadas del juego
        this.load.image(
            'chair_front',
            'assets/images/chair_front.png'
        );

        // Audio ambiente opcional
        this.load.audio(
            'reflection_ambience',
            'assets/audio/reflection_ambience.mp3'
        );
    }

    create() {

        const { width, height } = this.scale;

        // ===== FADE IN =====
        this.cameras.main.fadeIn(2000, 0, 0, 0);

        // ===== FONDO NEGRO =====
        this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x000000
        );

        // ===== AMBIENTE =====
        if (this.sound.get('reflection_ambience')) {
            this.ambience = this.sound.add(
                'reflection_ambience',
                { loop: true, volume: 0.35 }
            );
            this.ambience.play();
        }

        // ===== SILLAS FANTASMA =====
        for (let i = 0; i < 6; i++) {

            const chair = this.add.image(
                Phaser.Math.Between(120, width - 120),
                Phaser.Math.Between(120, height - 120),
                'chair_front'
            );

            chair.setAlpha(0.12);
            chair.setScale(0.8);
            chair.setDepth(1);
        }

        // ===== TEXTO REFLEXIÓN (PROGRESIVO) =====
        const lines = [
            "SI NO TE SIENTAS TÚ...",
            "ALGUIEN MÁS DECIDE POR TI.",
            "",
            "LAS SILLAS SIEMPRE SON MENOS.",
            "¿QUÉ VAS A HACER?"
        ];

        this.reflectionText = this.add.text(
            width / 2,
            height / 2 - 80,
            "",
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: "28px",
                color: "#ffffff",
                align: "center",
                lineSpacing: 18
            }
        ).setOrigin(0.5).setDepth(10);

        let index = 0;

        this.time.addEvent({
            delay: 900,
            repeat: lines.length - 1,
            callback: () => {
                this.reflectionText.text += lines[index] + "\n";
                index++;
            }
        });

        // ===== PULSO DE CÁMARA (RESPIRACIÓN) =====
        this.tweens.add({
            targets: this.cameras.main,
            zoom: 1.02,
            duration: 4000,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });

        // ===== BOTÓN REINTENTAR =====
        const retry = this.add.text(
            width / 2,
            height / 2 + 140,
            "REINTENTAR",
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: "26px",
                color: "#ffffff",
                backgroundColor: "#111111",
                padding: { x: 24, y: 14 }
            }
        )
            .setOrigin(0.5)
            .setInteractive()
            .setDepth(20);

        // Hover ON
        retry.on("pointerover", () => {

            retry.setStyle({
                backgroundColor: "#ffff00",
                color: "#000000"
            });

            this.tweens.add({
                targets: retry,
                scale: 1.1,
                duration: 150,
                ease: "Quad.easeOut"
            });

            // Silla simbólica detrás
            this.hoverChair = this.add.image(
                width / 2,
                height / 2 + 180,
                'chair_front'
            )
                .setAlpha(0.25)
                .setScale(1.1)
                .setDepth(5);


        });

        // Hover OFF
        retry.on("pointerout", () => {

            retry.setStyle({
                backgroundColor: "#111111",
                color: "#ffffff"
            });

            this.tweens.add({
                targets: retry,
                scale: 1,
                duration: 150,
                ease: "Quad.easeOut"
            });

            if (this.hoverChair) {
                this.hoverChair.destroy();
                this.hoverChair = null;
            }
        });

        // Click → volver al menú
        retry.on("pointerdown", () => {

            if (this.ambience) {
                this.ambience.stop();
            }

            this.cameras.main.fadeOut(1000, 0, 0, 0);

            this.time.delayedCall(1000, () => {
                this.scene.start("MenuScene");
            });
        });

        // ===== CTA EXPLORAR PÁGINA =====
        const explore = this.add.text(
            width / 2,
            height - 70,
            "EXPLORA LO QUE HAY DETRÁS DEL JUEGO ↓",
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: "14px",
                color: "#00ffff",
                align: "center"
            }
        )
            .setOrigin(0.5)
            .setAlpha(0)
            .setDepth(20);

        // Aparece con delay
        this.tweens.add({
            targets: explore,
            alpha: 1,
            duration: 2000,
            delay: 4000
        });

        // Parpadeo sutil
        this.tweens.add({
            targets: explore,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });
        // ===== CLICK → VOLVER AL MENÚ =====
        retry.on("pointerdown", () => {

            // Fade out dramático
            this.cameras.main.fadeOut(800, 0, 0, 0);

            this.time.delayedCall(800, () => {

                // 🔥 Reinicia TODAS las escenas
                this.scene.stop('Level1Scene');
                this.scene.stop('Level2Scene');
                this.scene.stop('Level3Scene');
                this.scene.stop('ReflectionScene');

                // Inicia menú limpio
                this.scene.start('MenuScene');

            });

        });

        // Scroll hacia la web
        window.addEventListener("wheel", () => {

            const nextSection =
                document.querySelector("#next-section");

            if (nextSection) {
                nextSection.scrollIntoView({
                    behavior: "smooth"
                });
            }
        });
    }
}


