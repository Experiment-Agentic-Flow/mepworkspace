
export interface IComponentView {
  getId(): string;
  isInputConnector(connectorId: string): boolean;
  isOutputConnector(connectorId: string): boolean;
  getPositionSummary(): string;
  getTypeString(): string;
  draw(context: CanvasRenderingContext2D): void;
}
