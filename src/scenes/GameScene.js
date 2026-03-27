import { MAP_DATA, TILE_SIZE, MAP_W, MAP_H } from '../map/MapData.js'

const PLAYER_SPEED = 150
const ACORN_COUNT = 20

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' })
    this.score = 0
    this.totalAcorns = ACORN_COUNT
  }

  create() {
    this.score = 0

    // ── Build tile map ──────────────────────────────────────────
    this._buildMap()

    // ── Decorations (trees, bushes) ─────────────────────────────
    this._placeDecor()

    // ── Acorns group ───────────────────────────────────────────
    this.acorns = this.physics.add.staticGroup()
    this._spawnAcorns(ACORN_COUNT)

    // ── Player ─────────────────────────────────────────────────
    this.player = this.physics.add.sprite(
      MAP_W * TILE_SIZE / 2,
      MAP_H * TILE_SIZE / 2,
      'player'
    )
    this.player.setCollideWorldBounds(true)
    this.player.setDepth(10)

    // ── Physics bounds ──────────────────────────────────────────
    this.physics.world.setBounds(0, 0, MAP_W * TILE_SIZE, MAP_H * TILE_SIZE)

    // ── Camera ─────────────────────────────────────────────────
    this.cameras.main.setBounds(0, 0, MAP_W * TILE_SIZE, MAP_H * TILE_SIZE)
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1)
    this.cameras.main.setZoom(2)

    // ── Inputs ─────────────────────────────────────────────────
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    })

    // ── Overlap: player + acorns ────────────────────────────────
    this.physics.add.overlap(
      this.player,
      this.acorns,
      this._collectAcorn,
      null,
      this
    )

    // ── Wall collision ──────────────────────────────────────────
    this.physics.add.collider(this.player, this.wallGroup)

    // ── Launch UI ───────────────────────────────────────────────
    this.scene.launch('UIScene', { gameScene: this })

    // ── Ambient dark fog overlay ────────────────────────────────
    this._addFog()
  }

  update() {
    const vel = { x: 0, y: 0 }

    if (this.cursors.left.isDown || this.wasd.left.isDown) vel.x = -PLAYER_SPEED
    else if (this.cursors.right.isDown || this.wasd.right.isDown) vel.x = PLAYER_SPEED

    if (this.cursors.up.isDown || this.wasd.up.isDown) vel.y = -PLAYER_SPEED
    else if (this.cursors.down.isDown || this.wasd.down.isDown) vel.y = PLAYER_SPEED

    // Diagonal normalisation
    if (vel.x !== 0 && vel.y !== 0) {
      vel.x *= 0.707
      vel.y *= 0.707
    }

    this.player.setVelocity(vel.x, vel.y)

    // Flip sprite based on direction
    if (vel.x < 0) this.player.setFlipX(true)
    else if (vel.x > 0) this.player.setFlipX(false)

    // Animate walking (simple bob)
    if (vel.x !== 0 || vel.y !== 0) {
      this.player.setAngle(Math.sin(this.time.now / 100) * 3)
    } else {
      this.player.setAngle(0)
    }
  }

  _buildMap() {
    this.wallGroup = this.physics.add.staticGroup()

    for (let row = 0; row < MAP_H; row++) {
      for (let col = 0; col < MAP_W; col++) {
        const tile = MAP_DATA[row][col]
        const x = col * TILE_SIZE + TILE_SIZE / 2
        const y = row * TILE_SIZE + TILE_SIZE / 2

        let key = 'tile_grass'
        if (tile === 1) key = 'tile_dark'
        else if (tile === 2) key = 'tile_path'
        else if (tile === 3) key = 'tile_tree'

        this.add.image(x, y, key).setDepth(0)

        // Tree tiles = solid walls
        if (tile === 3) {
          const wall = this.wallGroup.create(x, y, 'tile_tree')
          wall.setAlpha(0).setDepth(0) // invisible wall
          wall.refreshBody()
        }
      }
    }
  }

  _placeDecor() {
    // Place trees at tree-tile positions + random bushes
    const decorDepth = 5
    for (let row = 0; row < MAP_H; row++) {
      for (let col = 0; col < MAP_W; col++) {
        if (MAP_DATA[row][col] === 3) {
          const x = col * TILE_SIZE + TILE_SIZE / 2
          const y = row * TILE_SIZE + TILE_SIZE / 2
          this.add.image(x, y, 'tree').setDepth(decorDepth)
        }
      }
    }

    // Random bushes on grass tiles
    for (let i = 0; i < 30; i++) {
      let placed = false
      while (!placed) {
        const col = Phaser.Math.Between(1, MAP_W - 2)
        const row = Phaser.Math.Between(1, MAP_H - 2)
        if (MAP_DATA[row][col] === 0) {
          const x = col * TILE_SIZE + TILE_SIZE / 2
          const y = row * TILE_SIZE + TILE_SIZE / 2
          this.add.image(x, y, 'bush').setDepth(decorDepth)
          placed = true
        }
      }
    }
  }

  _spawnAcorns(count) {
    let placed = 0
    const centerCol = Math.floor(MAP_W / 2)
    const centerRow = Math.floor(MAP_H / 2)

    while (placed < count) {
      const col = Phaser.Math.Between(2, MAP_W - 3)
      const row = Phaser.Math.Between(2, MAP_H - 3)
      // Don't spawn on tree tiles or too close to player start
      const dist = Math.abs(col - centerCol) + Math.abs(row - centerRow)
      if (MAP_DATA[row][col] === 0 && dist > 3) {
        const x = col * TILE_SIZE + TILE_SIZE / 2 + Phaser.Math.Between(-4, 4)
        const y = row * TILE_SIZE + TILE_SIZE / 2 + Phaser.Math.Between(-4, 4)
        const acorn = this.acorns.create(x, y, 'acorn')
        acorn.setDepth(8)
        // Gentle bob animation
        this.tweens.add({
          targets: acorn,
          y: y - 3,
          duration: 800 + Phaser.Math.Between(0, 400),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
        placed++
      }
    }
  }

  _collectAcorn(player, acorn) {
    acorn.destroy()
    this.score++

    // Emit event to UI
    this.events.emit('scoreUpdate', this.score)

    // Sparkle effect
    this._sparkle(acorn.x, acorn.y)

    // Win condition
    if (this.score >= this.totalAcorns) {
      this.time.delayedCall(500, () => {
        this.events.emit('win')
      })
    }
  }

  _sparkle(x, y) {
    const particles = this.add.particles(x, y, 'acorn', {
      speed: { min: 40, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      lifespan: 400,
      quantity: 6,
      tint: [0xf0c84a, 0xd4a017, 0xffffff],
    })
    this.time.delayedCall(500, () => particles.destroy())
  }

  _addFog() {
    // Radial darkness around player — uses a render texture trick
    // We just add a dark vignette as a static overlay for now
    const w = this.scale.width * 3
    const h = this.scale.height * 3
    const fog = this.add.graphics()
    fog.setDepth(50)
    fog.setScrollFactor(0)
    // Actually do a camera-space overlay via UIScene
  }
}
