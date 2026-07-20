import { ViewComponent } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';
import { Position } from './Position';
import { IComponentView } from './IComponentView';

export class CableView implements IComponentView {
  constructor(private component: ViewComponent) {
    if (component == null || component.Discriminator !== 'Cable') {
      throw new Error('CableView must be provided with a Cable component');
    }
  }

  positions: Position[] = [];

  getId(): string {
    return this.component.Id!;
  }

  isInputConnector(connectorId: string): boolean {
    return connectorId === 'INPUT';
  }

  isOutputConnector(connectorId: string): boolean {
    return connectorId === 'OUTPUT';
  }

  getPositionSummary(): string {
    return this.positions.map((p) => p.toString()).join(',');
  }

  getTypeString(): string {
    return 'Cable';
  }

  private strokes: Path2D[] = [];

  draw(context: CanvasRenderingContext2D): void {
    this.strokes = [];
    if (this.positions.length < 2) {
      return;
    }
    var path = new Path2D();
    path.moveTo(this.positions[0].x, this.positions[0].y);
    for (let i = 1; i < this.positions.length; i++) {
      path.lineTo(this.positions[i].x, this.positions[i].y);
    }
    this.strokes.push(path);
    context.stroke(path);
  }

  isHit(context: CanvasRenderingContext2D, x: number, y: number): boolean {
    let res: boolean = false;
    this.strokes.forEach((p) => {
      res = res || context.isPointInStroke(p, x, y);
    });

    return res;
  }

  getComponent(): ViewComponent {
    return this.component;
  }
}
