import { CATALOG } from './catalog';

const FURNITURE = {
  bed: { height: 0.55, surface: true, color: '#f3efe6' },
  desk: { height: 0.75, surface: true, color: '#d9c4a3' },
  chair: { height: 0.9, color: '#9aa3ad' },
  shelf: { height: 1.8, color: '#e8e2d6' },
  sofa: { height: 0.8, color: '#b8c4d6' },
  rug: { height: 0.04, color: '#e9d8c4' },
  lamp: { height: 1.6, color: '#f1e3b8' },
  frame: { color: '#ffffff' },
  'wall-shelf': { color: '#d9c4a3' },
  clock: { color: '#ffffff' },
};

export const DEV_PRESETS = CATALOG.map((c) => {
  const spec = FURNITURE[c.file];
  return { ...c, spec: spec ?? { height: 1, stackable: true, color: '#cccccc' } };
});

const SIZE = Object.fromEntries(
  CATALOG.map((c) => [c.file, c.sizeLabel.match(/(\d+)×(\d+)/).slice(1).map(Number)])
);

export function buildDevProduct(preset, { name, price }) {
  const [w, len] = SIZE[preset.file];
  const wall = preset.kind === 'wall';
  return {
    name,
    price,
    quantity: 100,
    imageUrl: preset.imageUrl,
    modelUrl: preset.modelUrl,
    category: preset.category,
    tags: preset.tags,
    placement: {
      kind: wall ? 'WALL' : 'FLOOR',
      widthCells: w,
      depthCells: wall ? null : len,
      heightCells: wall ? len : null,
      modelHeight: wall ? null : preset.spec.height,
      color: preset.spec.color,
      surface: Boolean(preset.spec.surface),
      stackable: Boolean(preset.spec.stackable),
    },
  };
}