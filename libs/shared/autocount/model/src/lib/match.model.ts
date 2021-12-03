export interface Match {
  innerX: number;
  innerY: number;
  levelName: string;
  className: string;
  centerX: number;
  centerY: number;
  parentCenterX: number;
  parentCenterY: number;
  hasSubMatch: boolean;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  confidence: number;
  orientation: number;
  height: number;
  width: number;
  counted: boolean;
  selected?: boolean;
  imgDataURL?: string;
}
