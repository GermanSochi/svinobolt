export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' })
  }

  init(data) {
    this.gameScene = data.gameScene
  }

  create() {
    const { width, height } = this.scale

    // ── Score panel ─────────────────────────────────────────────
    // Background pill
    this.scoreBg = this.add.graphics()
    this.scoreBg.fillStyle(0x000000, 0.65)
    this.scoreBg.fillRoundedRect(8, 8, 160, 36, 8)

    // Acorn icon
    this.add.image(28, 26, 'acorn_icon').setScale(1.2)

    // Score text
    this.scoreText = this.add.text(50, 26, 'Жёлуди: 0', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '16px',
      color: '#f0c84a',
      stroke: '#3b2010',
      strokeThickness: 3,
    }).setOrigin(0, 0.5)

    // ── Title ────────────────────────────────────────────────────
    this.add.text(width / 2, 12, 'СВИНОБОЛТ', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '20px',
      color: '#c06878',
      stroke: '#0a0f0a',
      strokeThickness: 4,
      align: 'center',
    }).setOrigin(0.5, 0)

    // ── Controls hint ────────────────────────────────────────────
    this.add.text(width / 2, height - 14, 'WASD / ← → ↑ ↓  движение', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '11px',
      color: '#4a6a4a',
      stroke: '#0a0f0a',
      strokeThickness: 2,
    }).setOrigin(0.5, 1)

    // ── Dark vignette overlay ────────────────────────────────────
    this._buildVignette(width, height)

    // ── Listen for events from GameScene ────────────────────────
    this.gameScene.events.on('scoreUpdate', this._onScore, this)
    this.gameScene.events.on('win', this._onWin, this)
  }

  _onScore(score) {
    this.scoreText.setText(`Жёлуди: ${score}`)

    // Bump animation
    this.tweens.add({
      targets: this.scoreText,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 80,
      yoyo: true,
    })
  }

  _onWin() {
    const { width, height } = this.scale

    // Dim overlay
    const overlay = this.add.graphics()
    overlay.fillStyle(0x000000, 0.75)
    overlay.fillRect(0, 0, width, height)

    this.add.text(width / 2, height / 2 - 40, '🎉', {
      fontSize: '64px',
    }).setOrigin(0.5)

    this.add.text(width / 2, height / 2 + 30, 'ВСЕ ЖЁЛУДИ СОБРАНЫ!', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '22px',
      color: '#f0c84a',
      stroke: '#3b2010',
      strokeThickness: 4,
    }).setOrigin(0.5)

    this.add.text(width / 2, height / 2 + 70, 'Свинчик доволен 🐷', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '16px',
      color: '#e8a0b0',
    }).setOrigin(0.5)

    // Restart hint
    const restartText = this.add.text(width / 2, height / 2 + 110, '[R] — заново', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '14px',
      color: '#4a6a4a',
    }).setOrigin(0.5)

    // Blink
    this.tweens.add({
      targets: restartText,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    })

    // R key restart
    this.input.keyboard.once('keydown-R', () => {
      this.scene.stop('UIScene')
      this.scene.restart('GameScene')
    })
  }

  _buildVignette(w, h) {
    // Simple radial dark gradient as a render texture
    const rt = this.add.renderTexture(0, 0, w, h)
    const gfx = this.make.graphics({ add: false })

    // Outer ring dark
    gfx.fillStyle(0x000000, 0)
    gfx.fillRect(0, 0, w, h)

    // Draw gradient rings from outside in
    const cx = w / 2
    const cy = h / 2
    const maxR = Math.sqrt(cx * cx + cy * cy)
    const steps = 20
    for (let i = steps; i > 0; i--) {
      const r = (i / steps) * maxR * 1.2
      const alpha = Math.pow(i / steps, 2) * 0.6
      gfx.fillStyle(0x000000, alpha)
      gfx.fillCircle(cx, cy, r)
    }

    rt.draw(gfx, 0, 0)
    rt.setBlendMode(Phaser.BlendModes.MULTIPLY)
    rt.setDepth(60)
    gfx.destroy()
  }
}
