import { ChangeDetectionStrategy, Component, Input, OnChanges, OnInit, SimpleChange } from '@angular/core';
import { fabric} from 'fabric';
import { ICircleOptions, StaticCanvas} from 'fabric/fabric-impl';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-point-style-viewer',
  templateUrl: './point-style-viewer.component.html',
  styleUrls: ['./point-style-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PointStyleViewerComponent implements OnInit, OnChanges {
  @Input() circleStyle: string;
  @Input() fill: string;
  @Input() strokeColor: string;
  @Input() vertexStroke: string;
  @Input() strokeWidth: number;
  @Input() radius: number;
  @Input() linePattern: {name: string; strokeDashArray: number[]};
  canvas: StaticCanvas;
  canvasId = `point-style-viewer-${Guid.create()}`;

  constructor(){}

get circleOptions() {
  return  {
    left: 25,
    top: 25,
    stroke: this.strokeColor,
    baseStroke: this.strokeColor,
    strokeWidth: this.strokeWidth,
    vertexStroke: this.vertexStroke,
    baseVertexStroke: this.vertexStroke,
    radius:this.radius,
    fill: this.fill,
    baseFill: this.fill,
    linePattern: this.linePattern,
    circleStyle: this.circleStyle
  } as ICircleOptions;
}

  ngOnInit(): void {
    //This is required for the template binding to complete first, so the DOM id's are bound, then you can initialize fabric to do its job.
    setTimeout(() =>{
      this.canvas = new fabric.StaticCanvas(this.canvasId);
      this.canvas.add(
          new fabric.Circle(this.circleOptions),
      );
    });
  }

  public ngOnChanges(changes: { [propKey: string]: SimpleChange }): void {
    if(!this.canvas){
      return;
    }

    for (const propName in changes) {
      if(this.circleOptions.hasOwnProperty(propName)){
        const changedProp = changes[propName];
        this.circleOptions[propName] = changedProp.currentValue;
      }
    }
    const options = this.circleOptions;
    this.canvas.clear();
    this.canvas.add(
        new fabric.Circle(options),
    );
  }
}
