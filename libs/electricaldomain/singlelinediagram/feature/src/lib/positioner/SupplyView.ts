import { ViewComponent } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';
import { Position } from './Position';
import { IComponentView } from './IComponentView';


export class SupplyView implements IComponentView {
  constructor(private component: ViewComponent) {
    if (component == null || component.Discriminator !== "Supply") {
      throw new Error("SupplyView must be provided with a Supply component");
    }
  }

  position: Position = new Position;

  getId(): string {
    return this.component.Id!;
  }

  isInputConnector(connectorId: string): boolean {
    return false;
  }

  isOutputConnector(connectorId: string): boolean {
    return connectorId === "OUTPUT";
  }

  getPositionSummary(): string{
    return this.position.toString();
  }
  
  getTypeString(): string{
    return "Supply";
  }

  draw(context: CanvasRenderingContext2D): void{
    context.strokeRect(this.position.x - 25, this.position.y - 50, 50, 50);
  }
}
