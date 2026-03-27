export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    // Generate all textures programmatically — no external assets needed

    // --- TILES ---
    this._makeTile('tile_grass', 0x1a2e1a, 0x16261a, 16)
    this._makeTile('tile_dark', 0x0f1a0f, 0x0a140a, 16)
    this._makeTile('tile_path', 0x2a1f0f, 0x231a0c, 16)
    this._makeTile('tile_tree', 0x0a1a05, 0x162410, 16)

    // --- PLAYER (pig) ---
    this._makePixelArt('player', (gfx) => {
      // Body — pink pig
      gfx.fillStyle(0xe8a0b0)
      gfx.fillRect(4, 6, 24, 18)
      // Head
      gfx.fillRect(6, 2, 20, 12)
      // Snout
      gfx.fillStyle(0xd4607a)
      gfx.fillRect(10, 8, 12, 8)
      // Nostrils
      gfx.fillStyle(0xa03050)
      gfx.fillCircle(13, 13, 2)
      gfx.fillCircle(19, 13, 2)
      // Eyes
      gfx.fillStyle(0x1a0a0a)
      gfx.fillCircle(12, 6, 2)
      gfx.fillCircle(20, 6, 2)
      // Ears
      gfx.fillStyle(0xc06878)
      gfx.fillTriangle(6, 4, 10, 4, 8, 0)
      gfx.fillTriangle(22, 4, 26, 4, 24, 0)
      // Tail (squiggle)
      gfx.fillStyle(0xe8a0b0)
      gfx.fillCircle(28, 14, 2)
    }, 32, 32)

    // --- ACORN ---
    this._makePixelArt('acorn', (gfx) => {
      // Cap (dark brown)
      gfx.fillStyle(0x5c3a1a)
      gfx.fillEllipse(8, 5, 14, 8)
      gfx.fillStyle(0x7a4e22)
      gfx.fillRect(7, 4, 2, 3)
      // Body (golden)
      gfx.fillStyle(0xd4a017)
      gfx.fillEllipse(8, 11, 12, 13)
      // Shine
      gfx.fillStyle(0xf0c84a)
      gfx.fillCircle(6, 9, 2)
    }, 16, 20)

    // --- TREE DECOR ---
    this._makePixelArt('tree', (gfx) => {
      // Trunk
      gfx.fillStyle(0x3b2010)
      gfx.fillRect(11, 22, 10, 10)
      // Foliage layers
      gfx.fillStyle(0x0d2b0d)
      gfx.fillTriangle(16, 0, 4, 22, 28, 22)
      gfx.fillStyle(0x112e11)
      gfx.fillTriangle(16, 4, 6, 20, 26, 20)
      gfx.fillStyle(0x154018)
      gfx.fillTriangle(16, 8, 8, 20, 24, 20)
    }, 32, 32)

    // --- BUSH ---
    this._makePixelArt('bush', (gfx) => {
      gfx.fillStyle(0x0d2b0d)
      gfx.fillCircle(8, 12, 8)
      gfx.fillStyle(0x112e11)
      gfx.fillCircle(14, 10, 7)
      gfx.fillStyle(0x154018)
      gfx.fillCircle(20, 12, 6)
    }, 28, 20)

    // --- SCORE ICON ---
    this._makePixelArt('acorn_icon', (gfx) => {
      gfx.fillStyle(0x5c3a1a)
      gfx.fillEllipse(6, 4, 10, 6)
      gfx.fillStyle(0xd4a017)
      gfx.fillEllipse(6, 9, 9, 10)
    }, 12, 16)
  }

  create() {
    this.scene.start('GameScene')
  }

  _makeTile(key, colorA, colorB, size) {
    const gfx = this.make.graphics({ x: 0, y: 0, add: false })
    gfx.fillStyle(colorA)
    gfx.fillRect(0, 0, size, size)
    gfx.fillStyle(colorB)
    // Simple noise-like pattern
    gfx.fillRect(0, 0, 4, 4)
    gfx.fillRect(8, 4, 4, 4)
    gfx.fillRect(4, 8, 4, 4)
    gfx.fillRect(12, 12, 4, 4)
    gfx.generateTexture(key, size, size)
    gfx.destroy()
  }

  _makePixelArt(key, drawFn, w, h) {
    const gfx = this.make.graphics({ x: 0, y: 0, add: false })
    drawFn(gfx)
    gfx.generateTexture(key, w, h)
    gfx.destroy()
  }
}
