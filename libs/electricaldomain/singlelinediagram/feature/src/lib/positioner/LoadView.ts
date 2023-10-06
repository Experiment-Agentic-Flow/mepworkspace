import { ViewComponent } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';
import { Position } from './Position';
import { IComponentView } from './IComponentView';


export class LoadView implements IComponentView {
  constructor(private component: ViewComponent) {
    if (component == null || component.Discriminator !== "Load") {
      throw new Error("LoadView must be provided with a Load component");
    }
  }

  position: Position = new Position;

  getId(): string {
    return this.component.Id!;
  }

  isInputConnector(connectorId: string): boolean {
    return connectorId === "INPUT";
  }

  isOutputConnector(connectorId: string): boolean {
    return false;
  }

  getPositionSummary(): string{
    return this.position.toString();
  }
  
  getTypeString(): string{
    return "Load";
  }

  draw(context: CanvasRenderingContext2D): void{
    context.strokeRect(this.position.x - 25, this.position.y, 50, 50);
  }
}
