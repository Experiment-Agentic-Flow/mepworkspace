export interface SearchTemplate {
  searchId?: string;
  x: number;
  y: number;
  height: number;
  width: number;
  confidence: number;
  url: string;
  rotations: number[];
  delta: number;
  points?: { x: number; y: number }[];
  name: string;
  styleId?: string;
}
