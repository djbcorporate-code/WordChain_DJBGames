import { NoRepeatRarity } from '@wordchain/shared';

export interface MindLayerSpec {
  id: string;
  label: string;
  minDepth: number;
  bgGradient: string;
  glowColor: string;
  gridColor: string;
  badgeClass: string;
  accentHex: string;
}

export const MIND_LAYERS: MindLayerSpec[] = [
  {
    id: 'SURFACE',
    label: 'SURFACE THOUGHT',
    minDepth: 0,
    bgGradient: 'from-[#0b0e1a] via-[#10101e] to-[#070911]',
    glowColor: 'rgba(251, 146, 60, 0.22)',
    gridColor: 'rgba(251, 146, 60, 0.09)',
    badgeClass: 'text-orange-300 border-orange-400/35 bg-orange-500/12',
    accentHex: '#fb923c',
  },
  {
    id: 'SUBCONSCIOUS',
    label: 'SUBCONSCIOUS',
    minDepth: 300,
    bgGradient: 'from-[#110a16] via-[#190d1f] to-[#080712]',
    glowColor: 'rgba(244, 63, 94, 0.22)',
    gridColor: 'rgba(244, 63, 94, 0.09)',
    badgeClass: 'text-rose-300 border-rose-400/35 bg-rose-500/12',
    accentHex: '#fb7185',
  },
  {
    id: 'REFLEX',
    label: 'REFLEX LAYER',
    minDepth: 650,
    bgGradient: 'from-[#0d091d] via-[#140e2d] to-[#070614]',
    glowColor: 'rgba(139, 92, 246, 0.26)',
    gridColor: 'rgba(167, 139, 250, 0.1)',
    badgeClass: 'text-violet-300 border-violet-400/35 bg-violet-500/12',
    accentHex: '#a78bfa',
  },
  {
    id: 'DEEP_VAULT',
    label: 'DEEP VAULT',
    minDepth: 1050,
    bgGradient: 'from-[#06131c] via-[#091c28] to-[#040910]',
    glowColor: 'rgba(34, 211, 238, 0.24)',
    gridColor: 'rgba(34, 211, 238, 0.09)',
    badgeClass: 'text-cyan-300 border-cyan-400/35 bg-cyan-500/12',
    accentHex: '#22d3ee',
  },
  {
    id: 'SINGULARITY',
    label: 'GHOST SINGULARITY',
    minDepth: 1500,
    bgGradient: 'from-[#07150d] via-[#0b1f14] to-[#040b07]',
    glowColor: 'rgba(163, 230, 53, 0.26)',
    gridColor: 'rgba(163, 230, 53, 0.1)',
    badgeClass: 'text-lime-300 border-lime-400/40 bg-lime-500/15',
    accentHex: '#a3e635',
  },
];

export const DEPTH_GAIN_BY_RARITY: Record<NoRepeatRarity, number> = {
  COMMON: 100,
  MEDIUM: 160,
  RARE: 240,
};

export function getDepthGainForRarity(rarity: NoRepeatRarity | null | undefined): number {
  if (!rarity) return 0;
  return DEPTH_GAIN_BY_RARITY[rarity] ?? 100;
}

export function getMindLayerForDepth(depthMeters: number): MindLayerSpec {
  let active = MIND_LAYERS[0];
  for (const layer of MIND_LAYERS) {
    if (depthMeters >= layer.minDepth) {
      active = layer;
    }
  }
  return active;
}

export interface MindTierBearing {
  id: string;
  label: string;
  rangeLabel: string;
  minDepth: number;
  flavor: string;
  colorClass: string;
}

export const MIND_TIER_BEARINGS: MindTierBearing[] = [
  {
    id: 'SURFACE',
    label: 'Surface Echo',
    rangeLabel: '0–299m',
    minDepth: 0,
    flavor: 'Still close to obvious answers.',
    colorClass: 'text-slate-300 border-white/15 bg-white/[0.04]',
  },
  {
    id: 'LATERAL',
    label: 'Lateral Runner',
    rangeLabel: '300–649m',
    minDepth: 300,
    flavor: 'Starting to slip past the Oracle scan.',
    colorClass: 'text-orange-300 border-orange-400/35 bg-orange-500/12',
  },
  {
    id: 'SHADOW',
    label: 'Shadow Signal',
    rangeLabel: '650–1049m',
    minDepth: 650,
    flavor: 'Unpredictable picks under heavy clock pressure.',
    colorClass: 'text-violet-300 border-violet-400/35 bg-violet-500/12',
  },
  {
    id: 'PHANTOM',
    label: 'Deep Phantom',
    rangeLabel: '1050–1499m',
    minDepth: 1050,
    flavor: 'Invisible inside the Deep Vault.',
    colorClass: 'text-cyan-300 border-cyan-400/35 bg-cyan-500/12',
  },
  {
    id: 'SINGULARITY',
    label: 'One in a Singularity',
    rangeLabel: '1500m+',
    minDepth: 1500,
    flavor: 'The System cannot model your mind.',
    colorClass: 'text-lime-300 border-lime-400/45 bg-lime-500/15',
  },
];

export function getMindBearingForDepth(depthMeters: number): MindTierBearing {
  let active = MIND_TIER_BEARINGS[0];
  for (const b of MIND_TIER_BEARINGS) {
    if (depthMeters >= b.minDepth) active = b;
  }
  return active;
}
