const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 500 },
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

let player;
let cursors;
let bullets;
let enemies;
let platforms;
let score = 0;
let scoreText;
let facing = "right";

let health = 5;
let heartsText;
let canTakeDamage = true;

function preload () {
    this.load.image('sky', 'https://labs.phaser.io/assets/skies/space3.png');
    this.load.image('ground', 'https://labs.phaser.io/assets/sprites/platform.png');
    this.load.image('player', 'https://labs.phaser.io/assets/sprites/phaser-dude.png');
    this.load.image('enemy', 'https://labs.phaser.io/assets/sprites/baddie.png');
    this.load.image('bullet', 'https://labs.phaser.io/assets/sprites/bullets/bullet11.png');
}

function create () {
    this.add.image(400, 300, 'sky');

    platforms = this.physics.add.staticGroup();

    // Ground
    platforms.create(400, 580, 'ground').setScale(2).refreshBody();

    // 🟫 Platforms (left, center, right spaced out)
    platforms.create(150, 350, 'ground').setScale(0.3, 0.3).refreshBody();
    platforms.create(400, 250, 'ground').setScale(0.3, 0.3).refreshBody();
    platforms.create(650, 350, 'ground').setScale(0.3, 0.3).refreshBody();

    // Player
    player = this.physics.add.sprite(100, 450, 'player');
    player.setCollideWorldBounds(true);

    cursors = this.input.keyboard.createCursorKeys();

    bullets = this.physics.add.group();
    enemies = this.physics.add.group();

    this.physics.add.collider(player, platforms);
    this.physics.add.collider(enemies, platforms);

    this.physics.add.overlap(bullets, enemies, hitEnemy, null, this);
    this.physics.add.overlap(player, enemies, playerHit, null, this);

    // Score
    scoreText = this.add.text(10, 10, "Score: 0", {
        fontSize: "20px",
        fill: "#fff"
    });

    // ❤️ Hearts
    heartsText = this.add.text(10, 40, "❤️❤️❤️❤️❤️", {
        fontSize: "20px"
    });

    this.input.keyboard.on('keydown-SPACE', shoot, this);

    this.time.addEvent({
        delay: 1200,
        callback: spawnEnemy,
        callbackScope: this,
        loop: true
    });
}

function update () {
    player.setVelocityX(0);

    if (cursors.left.isDown) {
        player.setVelocityX(-200);
        facing = "left";
    } 
    else if (cursors.right.isDown) {
        player.setVelocityX(200);
        facing = "right";
    }

    if (cursors.up.isDown && player.body.touching.down) {
        player.setVelocityY(-350);
    }
}

function shoot () {
    let bullet = bullets.create(player.x, player.y, 'bullet');

    // 🔥 Keep bullet perfectly straight
    bullet.body.allowGravity = false;

    if (facing === "left") {
        bullet.setVelocityX(-500);
    } else {
        bullet.setVelocityX(500);
    }

    // Auto-destroy after time
    setTimeout(() => {
        if (bullet.active) bullet.destroy();
    }, 1500);
}

function spawnEnemy () {
    let side = Phaser.Math.Between(0, 1);
    let enemy;

    if (side === 0) {
        enemy = enemies.create(800, 450, 'enemy');
    } else {
        enemy = enemies.create(0, 450, 'enemy');
    }

    let speed = Phaser.Math.Between(150, 300);
    enemy.setVelocityX(side === 0 ? -speed : speed);

    // Aggressive jumping enemies
    enemy.jumpTimer = setInterval(() => {
        if (enemy.body && enemy.body.touching.down) {
            let jumpPower = Phaser.Math.Between(300, 500);
            enemy.setVelocityY(-jumpPower);
        }
    }, Phaser.Math.Between(600, 1200));
}

function hitEnemy (bullet, enemy) {
    bullet.destroy();
    enemy.destroy();

    score += 10;
    scoreText.setText("Score: " + score);

    if (enemy.jumpTimer) {
        clearInterval(enemy.jumpTimer);
    }
}

function playerHit (player, enemy) {
    if (!canTakeDamage) return;

    canTakeDamage = false;
    health--;

    heartsText.setText("❤️".repeat(health));

    player.setTint(0xff0000);

    if (health <= 0) {
        player.setTint(0x000000);
        player.setVelocity(0, 0);
        this.physics.pause();

        this.add.text(300, 250, "GAME OVER", {
            fontSize: "40px",
            fill: "#fff"
        });
    }

    setTimeout(() => {
        canTakeDamage = true;
        player.clearTint();
    }, 1000);
}