import { ViewComponent } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';
import { Position } from './Position';
import { IComponentView } from './IComponentView';


export class DistributionBoardView implements IComponentView {
  constructor(private component: ViewComponent) {
    if (component == null || component.Discriminator !== "DistributionBoard") {
      throw new Error("DistributionBoardView must be provided with a DistributionBoard component");
    }
  }

  startPosition: Position = new Position;
  endPosition: Position = new Position;

  getId(): string {
    return this.component.Id!;
  }

  isInputConnector(connectorId: string): boolean {
    return connectorId === "INPUT";
  }

  isOutputConnector(connectorId: string): boolean {
    let regexp = /^OUTPUT_WAY.*_PHASE.*$/;
    let test = regexp.test(connectorId);
    return test;
  }

  getPositionSummary(): string{
    return this.startPosition.toString() + " - " + this.endPosition.toString();
  }
  
  getTypeString(): string{
    return "DB";
  }

  draw(context: CanvasRenderingContext2D): void{
    context.strokeRect(this.startPosition.x, this.startPosition.y - 50, this.endPosition.x - this.startPosition.x, 100);
  }
}
