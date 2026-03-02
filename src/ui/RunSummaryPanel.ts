/**
 * RunSummaryPanel.ts — Enriched Game Over screen renderer
 *
 * Renders the post-run analytics directly onto the GameOverScene.
 * Sections:
 * 1. Cause of Death (defeat only) — enemy name, turn, floor
 * 2. Stats Grid — core run statistics in two columns
 * 3. Deck Composition — colored bar + mana curve
 * 4. Most Played Card
 * 5. Tips (defeat only, max 2)
 *
 * All rendering is done via Phaser text and graphics primitives.
 */
import Phaser from 'phaser';
import { Card } from '../entities/Card';
import {
  GAME_WIDTH,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
  COLOR_FIRE,
  COLOR_ICE,
  COLOR_NATURE,
  COLOR_ARCANE,
} from '../config/constants';
import {
  getElementDistribution,
  getTypeBreakdown,
  getManaCurve,
  getMostPlayedCard,
  generateTips,
} from './DeckAnalytics';

/** Color for neutral element in the bar */
const COLOR_NEUTRAL = 0x9e9e9e;

/** All the data the panel needs to render */
export interface IRunSummaryData {
  readonly isVictory: boolean;
  readonly killerEnemyName: string;
  readonly deathTurn: number;
  readonly floor: number;
  readonly currentAct: number;
  readonly combatsWon: number;
  readonly totalCardsPlayed: number;
  readonly totalDamageDealt: number;
  readonly totalDamageTaken: number;
  readonly totalHealingDone: number;
  readonly highestSingleHit: number;
  readonly playerHp: number;
  readonly playerMaxHp: number;
  readonly playerGold: number;
  readonly relicCount: number;
  readonly fluxCrystalsEarned: number;
  readonly seed: string;
  readonly deck: readonly Card[];
  readonly cardPlayCounts: Map<string, { name: string; count: number }>;
}

/**
 * Render the full run summary panel onto a Phaser scene.
 *
 * @param scene - The Phaser scene to render into
 * @param data - All run data needed for the summary
 * @param startY - Y coordinate to start rendering from
 * @returns The Y coordinate after the last rendered element
 */
export function renderRunSummary(
  scene: Phaser.Scene,
  data: IRunSummaryData,
  startY: number,
): number {
  let y = startY;

  /* ── Section 1: Cause of Death (defeat only) ──────────── */
  if (!data.isVictory && data.killerEnemyName) {
    scene.add.text(GAME_WIDTH / 2, y,
      `Killed by ${data.killerEnemyName} on Turn ${data.deathTurn}, Floor ${data.floor}`,
      {
        fontSize: '11px',
        color: '#ef5350',
        fontFamily: 'monospace',
        fontStyle: 'italic',
      },
    ).setOrigin(0.5);
    y += 22;
  }

  /* ── Section 2: Stats Grid (two columns) ──────────────── */
  const leftCol = GAME_WIDTH / 2 - 140;
  const rightCol = GAME_WIDTH / 2 + 140;
  const lineH = 20;

  const stats = [
    { label: 'Act Reached', value: `${data.currentAct}` },
    { label: 'Floor Reached', value: `${data.floor}` },
    { label: 'Combats Won', value: `${data.combatsWon}` },
    { label: 'Cards Played', value: `${data.totalCardsPlayed}` },
    { label: 'Damage Dealt', value: `${data.totalDamageDealt}` },
    { label: 'Damage Taken', value: `${data.totalDamageTaken}` },
    { label: 'Healing Done', value: `${data.totalHealingDone}` },
    { label: 'Highest Hit', value: `${data.highestSingleHit}` },
    { label: 'Final HP', value: `${Math.max(0, data.playerHp)}/${data.playerMaxHp}` },
    { label: 'Gold Earned', value: `${data.playerGold}` },
    { label: 'Relics', value: `${data.relicCount}` },
    { label: 'Deck Size', value: `${data.deck.length}` },
  ];

  for (let i = 0; i < stats.length; i++) {
    const sy = y + i * lineH;

    scene.add.text(leftCol, sy, stats[i].label, {
      fontSize: '11px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    });

    scene.add.text(rightCol, sy, stats[i].value, {
      fontSize: '11px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(1, 0);
  }

  y += stats.length * lineH + 4;

  /* Flux Crystals — special highlight */
  scene.add.text(leftCol, y, 'Flux Crystals', {
    fontSize: '11px',
    color: '#ce93d8',
    fontFamily: 'monospace',
  });
  scene.add.text(rightCol, y, `+${data.fluxCrystalsEarned}`, {
    fontSize: '11px',
    color: '#ce93d8',
    fontFamily: 'monospace',
    fontStyle: 'bold',
  }).setOrigin(1, 0);
  y += lineH + 6;

  /* ── Section 3: Deck Composition Bar ──────────────────── */
  if (data.deck.length > 0) {
    const elemDist = getElementDistribution(data.deck);
    const barWidth = 260;
    const barHeight = 12;
    const barX = GAME_WIDTH / 2 - barWidth / 2;

    scene.add.text(GAME_WIDTH / 2, y, 'Deck Composition', {
      fontSize: '10px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
    }).setOrigin(0.5);
    y += 16;

    /* Draw colored bar segments proportional to element counts */
    const gfx = scene.add.graphics();
    const total = data.deck.length;
    const segments = [
      { count: elemDist.fire, color: COLOR_FIRE },
      { count: elemDist.ice, color: COLOR_ICE },
      { count: elemDist.nature, color: COLOR_NATURE },
      { count: elemDist.arcane, color: COLOR_ARCANE },
      { count: elemDist.neutral, color: COLOR_NEUTRAL },
    ];

    let segX = barX;
    for (const seg of segments) {
      if (seg.count === 0) continue;
      const segWidth = (seg.count / total) * barWidth;
      gfx.fillStyle(seg.color, 0.85);
      gfx.fillRect(segX, y, segWidth, barHeight);
      segX += segWidth;
    }

    /* Border around the bar */
    gfx.lineStyle(1, 0x424242, 0.8);
    gfx.strokeRect(barX, y, barWidth, barHeight);
    y += barHeight + 4;

    /* Element legend below bar */
    const legendItems = [
      { label: `F:${elemDist.fire}`, color: '#ff6b35' },
      { label: `I:${elemDist.ice}`, color: '#80deea' },
      { label: `N:${elemDist.nature}`, color: '#66bb6a' },
      { label: `A:${elemDist.arcane}`, color: '#ce93d8' },
      { label: `U:${elemDist.neutral}`, color: '#9e9e9e' },
    ];
    const legendGap = 52;
    const legendStartX = GAME_WIDTH / 2 - (legendItems.length * legendGap) / 2 + legendGap / 2;

    for (let i = 0; i < legendItems.length; i++) {
      scene.add.text(legendStartX + i * legendGap, y, legendItems[i].label, {
        fontSize: '9px',
        color: legendItems[i].color,
        fontFamily: 'monospace',
      }).setOrigin(0.5);
    }
    y += 14;

    /* Type breakdown */
    const typeBreak = getTypeBreakdown(data.deck);
    scene.add.text(GAME_WIDTH / 2, y,
      `ATK:${typeBreak.attack}  SKL:${typeBreak.skill}  PWR:${typeBreak.power}`,
      {
        fontSize: '9px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      },
    ).setOrigin(0.5);
    y += 14;

    /* Simple mana curve (text-based bar chart) */
    const manaCurve = getManaCurve(data.deck);
    if (manaCurve.maxCost <= 6) {
      let curveStr = 'Mana: ';
      for (let cost = 0; cost <= manaCurve.maxCost; cost++) {
        const count = manaCurve.costs[cost];
        const bar = '\u2588'.repeat(Math.min(count, 8));
        curveStr += `${cost}[${bar}${count}] `;
      }
      scene.add.text(GAME_WIDTH / 2, y, curveStr.trim(), {
        fontSize: '8px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      }).setOrigin(0.5);
      y += 14;
    }
  }

  /* ── Section 4: Most Played Card ──────────────────────── */
  const mostPlayed = getMostPlayedCard(data.cardPlayCounts);
  if (mostPlayed) {
    scene.add.text(GAME_WIDTH / 2, y,
      `Most Played: ${mostPlayed.name} (${mostPlayed.count}x)`,
      {
        fontSize: '10px',
        color: CSS_GOLD,
        fontFamily: 'monospace',
      },
    ).setOrigin(0.5);
    y += 16;
  }

  /* ── Section 5: Tips (defeat only) ────────────────────── */
  const tips = generateTips({
    isVictory: data.isVictory,
    deckSize: data.deck.length,
    totalHealingDone: data.totalHealingDone,
    totalDamageTaken: data.totalDamageTaken,
    killerEnemyName: data.killerEnemyName,
    combatsWon: data.combatsWon,
    floor: data.floor,
  });

  if (tips.length > 0) {
    y += 4;
    for (const tip of tips) {
      scene.add.text(GAME_WIDTH / 2, y, `\u25b6 ${tip.text}`, {
        fontSize: '9px',
        color: '#ffd54f',
        fontFamily: 'monospace',
        wordWrap: { width: GAME_WIDTH - 120 },
        align: 'center',
      }).setOrigin(0.5, 0);
      y += 24;
    }
  }

  /* Seed display */
  y += 4;
  scene.add.text(GAME_WIDTH / 2, y, `Seed: ${data.seed}`, {
    fontSize: '9px',
    color: CSS_LIGHT_GRAY,
    fontFamily: 'monospace',
  }).setOrigin(0.5);
  y += 16;

  return y;
}
