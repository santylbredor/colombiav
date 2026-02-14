import MenuScene from "./scenes/MenuScene.js";
import Level1Scene from "./scenes/Level1Scene.js";
import Level2Scene from "./scenes/Level2Scene.js";
import Level3Scene from "./scenes/Level3Scene.js";
import ReflectionScene from "./scenes/ReflectionScene.js";

window.addEventListener("load", () => {

    const config = {
        type: Phaser.AUTO,

        width: 1280,
        height: 720,

        parent: "phaser-game", // 👈 HERO CONTAINER

        backgroundColor: "#000000",

        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            width: 1280,
            height: 720
        },

        physics: {
            default: "arcade",
            arcade: {
                gravity: { y: 1000 },
                debug: false
            }
        },

        scene: [
            MenuScene,
            Level1Scene,
            Level2Scene,
            Level3Scene,
            ReflectionScene
        ]
    };

    new Phaser.Game(config);

});


