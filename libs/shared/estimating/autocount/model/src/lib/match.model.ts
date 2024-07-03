export interface Match {
  /**
   * Not used at the moment. All values returned from server are 0.
   */
  innerX: number;
  /**
   * Not used at the moment. All values returned from server are 0.
   */
  innerY: number;
  /**
   * Not used at the moment. All values returned from server are "1".
   */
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
}
