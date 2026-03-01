/**
 * ParticleEffects.ts — Element-specific particle effects for Arcana Wilds
 *
 * Creates visual particle effects for card plays, impacts, and
 * elemental abilities. Uses Phaser's built-in particle system
 * with colored circles as placeholders for real particle sprites.
 *
 * Effects:
 * - Fire: Rising orange/red embers
 * - Ice: Falling blue/cyan crystals
 * - Nature: Drifting green leaves
 * - Arcane: Spiraling purple sparks
 * - Impact: Burst of white sparks at a point
 * - Heal: Rising green particles
 */
import Phaser from 'phaser';
import { Element } from '../types';

/** Color palettes for each element's particles */
const ELEMENT_PARTICLE_COLORS: Record<string, number[]> = {
  [Element.Fire]: [0xff6b35, 0xc62828, 0xf9a825, 0xff8f00],
  [Element.Ice]: [0x80deea, 0x42a5f5, 0xb3e5fc, 0xffffff],
  [Element.Nature]: [0x66bb6a, 0x2e7d32, 0xa5d6a7, 0x81c784],
  [Element.Arcane]: [0xce93d8, 0x7e57c2, 0xb39ddb, 0xea80fc],
  [Element.Neutral]: [0xfafafa, 0xbdbdbd, 0xe0e0e0, 0x9e9e9e],
};

export class ParticleEffects {
  /**
   * Create a burst of element-colored particles at a position.
   * Good for card play effects and impacts.
   *
   * @param scene - The Phaser scene to add particles to
   * @param x - Center X position
   * @param y - Center Y position
   * @param element - Which element's color palette to use
   * @param count - Number of particles (default 12)
   */
  static elementBurst(
    scene: Phaser.Scene,
    x: number,
    y: number,
    element: Element,
    count: number = 12,
  ): void {
    const colors = ELEMENT_PARTICLE_COLORS[element] ?? ELEMENT_PARTICLE_COLORS[Element.Neutral];

    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 2 + Math.random() * 3;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 40 + Math.random() * 60;

      const particle = scene.add.circle(x, y, size, color, 1).setDepth(100);

      scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scaleX: 0.3,
        scaleY: 0.3,
        duration: 400 + Math.random() * 300,
        ease: 'Power2',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Create rising ember particles (fire theme).
   *
   * @param scene - The Phaser scene
   * @param x - Center X position
   * @param y - Starting Y position
   * @param count - Number of embers (default 8)
   */
  static fireEmbers(
    scene: Phaser.Scene,
    x: number,
    y: number,
    count: number = 8,
  ): void {
    const colors = ELEMENT_PARTICLE_COLORS[Element.Fire];

    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 1.5 + Math.random() * 2;
      const offsetX = (Math.random() - 0.5) * 40;

      const particle = scene.add.circle(x + offsetX, y, size, color, 1).setDepth(100);

      scene.tweens.add({
        targets: particle,
        y: y - 50 - Math.random() * 60,
        x: x + offsetX + (Math.random() - 0.5) * 20,
        alpha: 0,
        duration: 600 + Math.random() * 400,
        ease: 'Power1',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Create a healing effect (green rising sparkles).
   *
   * @param scene - The Phaser scene
   * @param x - Center X position
   * @param y - Center Y position
   */
  static healEffect(
    scene: Phaser.Scene,
    x: number,
    y: number,
  ): void {
    for (let i = 0; i < 10; i++) {
      const size = 1.5 + Math.random() * 2;
      const offsetX = (Math.random() - 0.5) * 30;
      const color = [0x66bb6a, 0xa5d6a7, 0x81c784][Math.floor(Math.random() * 3)];

      const particle = scene.add.circle(x + offsetX, y, size, color, 1).setDepth(100);

      scene.tweens.add({
        targets: particle,
        y: y - 40 - Math.random() * 30,
        alpha: 0,
        duration: 500 + Math.random() * 300,
        delay: i * 50,
        ease: 'Power1',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Create a shield/block effect (blue expanding ring).
   *
   * @param scene - The Phaser scene
   * @param x - Center X
   * @param y - Center Y
   */
  static blockEffect(
    scene: Phaser.Scene,
    x: number,
    y: number,
  ): void {
    const ring = scene.add.circle(x, y, 5)
      .setStrokeStyle(2, 0x42a5f5, 0.8)
      .setDepth(100);

    scene.tweens.add({
      targets: ring,
      scaleX: 5,
      scaleY: 5,
      alpha: 0,
      duration: 400,
      ease: 'Power2',
      onComplete: () => ring.destroy(),
    });
  }

  /**
   * Create a damage impact burst (red/white sparks).
   *
   * @param scene - The Phaser scene
   * @param x - Impact X
   * @param y - Impact Y
   */
  static impactBurst(
    scene: Phaser.Scene,
    x: number,
    y: number,
  ): void {
    const colors = [0xfafafa, 0xef5350, 0xff8a80];

    for (let i = 0; i < 8; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 1.5 + Math.random() * 2;
      const angle = (Math.PI * 2 * i) / 8;
      const speed = 20 + Math.random() * 30;

      const particle = scene.add.circle(x, y, size, color, 1).setDepth(100);

      scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        duration: 250 + Math.random() * 150,
        ease: 'Power2',
        onComplete: () => particle.destroy(),
      });
    }
  }
}
