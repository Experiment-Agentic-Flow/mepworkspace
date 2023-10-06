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

  private strokes: Path2D[] = [];

  draw(context: CanvasRenderingContext2D): void{
    this.strokes = [];
    var path = new Path2D();
    path.rect(this.position.x - 25, this.position.y, 50, 50);
    this.strokes.push(path);
    context.stroke(path);    
    context.font = "30px Arial";
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText("L", this.position.x, this.position.y + 25);
  }

  isHit(context: CanvasRenderingContext2D, x: number, y: number): boolean{    
    var path = new Path2D();
    path.rect(this.position.x - 25, this.position.y, 50, 50);
    return context.isPointInStroke(path,x,y);
  }

  getComponent(): ViewComponent {
      return this.component;
  }
}
