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

  private strokes: Path2D[] = [];

  draw(context: CanvasRenderingContext2D): void{
    this.strokes = [];
    var path = new Path2D();
    path.rect(this.position.x - 25, this.position.y - 50, 50, 50);
    this.strokes.push(path);
    context.stroke(path);    
    context.font = "30px Arial";
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText("TN", this.position.x, this.position.y - 25);
  }

  isHit(context: CanvasRenderingContext2D, x: number, y: number): boolean{    
    var path = new Path2D();
    path.rect(this.position.x - 25, this.position.y - 50, 50, 50);
    return context.isPointInStroke(path,x,y);
  }

  getComponent(): ViewComponent {
      return this.component;
  }
}
