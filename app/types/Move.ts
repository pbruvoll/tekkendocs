export type Move = {
  id: string;
  characterId: string;
  moveNumber: number;
  command: string;
  /** Other commands for the same move, such as RFF.df+1 for Hwoarang df+1 */
  altCommands?: string[];
  name?: string;
  hitLevel: string;
  damage: string;
  startup: string;
  block: string;
  hit: string;
  counterHit: string;
  notes: string;
  tags?: Record<string, string>;
  transitions?: string[];
  ytVideo?: { id: string; start?: string; end?: string };
  image?: string;
  video?: string;
  recovery?: string;
  recoveryState?: string;
  totalFrames?: string;
};
