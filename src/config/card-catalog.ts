import type { CardMotif } from '../types/card';
import type { Theme } from '../types/settings';

interface MotifNames {
  'code-vibes': string[];
  games: string[];
  'da-projects': string[];
  food: string[];
}

const MOTIF_NAMES: MotifNames = {
  'code-vibes': [
    'git', 'typescript', 'javascript', 'html', 'vscode', 'css',
    'django', 'angular', 'terminal', 'python', 'github', 'nodejs',
    'bootstrap', 'vue', 'react', 'sass', 'database', 'firebase'
  ],
  games: [
    'circle-guard', 'square-guard', 'triangle-guard', 'maze', 'creeper',
    'mushroom', 'dice', 'banana', 'controller', 'pac-ghost', 'coin',
    'snake', 'level-up', 'pacman', 'handheld', 'puzzle', 'ace', 'play'
  ],
  'da-projects': [
    'noodles', 'soup', 'eggs', 'flower', 'join', 'chef', 'project-green',
    'shopping', 'pokeball', 'tic-tac-toe', 'smile', 'arrow', 'chat',
    'sombrero', 'tree', 'profile', 'wave', 'currency'
  ],
  food: [
    'fries', 'pizza', 'sandwich', 'donut', 'sushi', 'corn-dog', 'burger',
    'pretzel', 'cupcake', 'chocolate-cake', 'pudding', 'chocolate',
    'fried-chicken', 'wrap', 'taco', 'ice-cream', 'salad', 'macarons'
  ]
};

/**
 * Creates a deployment-relative URL for a public asset.
 *
 * @param path - Path relative to the assets directory.
 * @returns Asset URL.
 */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}assets/${path}`;
}

/**
 * Converts a verified motif name into its card descriptor.
 *
 * @param theme - Selected theme.
 * @param name - Motif filename without extension.
 * @returns The motif descriptor.
 */
function createMotif(theme: Theme, name: string): CardMotif {
  const EXTENSION: string = theme === 'code-vibes' ? 'svg' : 'png';
  return {
    id: name,
    label: name.replaceAll('-', ' '),
    image: assetUrl(`themes/${theme}/${name}.${EXTENSION}`)
  };
}

/**
 * Returns all original motifs of the chosen theme.
 *
 * @param theme - Selected theme.
 * @returns A fresh collection of motif descriptors.
 */
export function getMotifs(theme: Theme): CardMotif[] {
  const MOTIFS: CardMotif[] = [];
  for (const name of MOTIF_NAMES[theme]) {
    MOTIFS.push(createMotif(theme, name));
  }
  return MOTIFS;
}
