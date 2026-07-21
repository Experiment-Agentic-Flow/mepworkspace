import { ViewComponent } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';

export interface IComponentView {
  getId(): string;
  isInputConnector(connectorId: string): boolean;
  isOutputConnector(connectorId: string): boolean;
  getPositionSummary(): string;
  getTypeString(): string;
  draw(context: CanvasRenderingContext2D): void;
  isHit(context: CanvasRenderingContext2D, x: number, y: number): boolean;
  getComponent(): ViewComponent;
}
