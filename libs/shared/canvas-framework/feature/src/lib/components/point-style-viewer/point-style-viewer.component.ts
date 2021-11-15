import {ChangeDetectionStrategy, Component, Input, OnChanges, OnInit, SimpleChange, SimpleChanges} from '@angular/core';
import {FabricExtensionsService} from '@hcworkspace/shared/canvas-framework/util';
import {fabric} from 'fabric';
import {ICircleOptions, StaticCanvas} from 'fabric/fabric-impl';

@Component({
  selector: 'mep-point-style-viewer',
  templateUrl: './point-style-viewer.component.html',
  styleUrls: ['./point-style-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PointStyleViewerComponent implements OnInit, OnChanges {
  @Input() circleStyle;// = 'triangle';
  @Input() fill;// = '#0000ff';
  @Input() strokeColor;// = '#ff0000';
  @Input() vertexStroke; //= '#00ff00';
  @Input() strokeWidth;// = 6;
  @Input() radius;// = 7;
  @Input() linePattern;// =  { name: 'Solid', strokeDashArray: null };
  canvas: StaticCanvas;


get circleOptions() {
  return  {
    left: 25,
    top: 25,

    stroke: this.strokeColor,
    highlighterStroke: '#ffff00',
    baseStroke: this.strokeColor,
    strokeWidth: this.strokeWidth,
    highlighterWidth: 20,
    vertexStroke: this.vertexStroke,
    baseVertexStroke: this.vertexStroke,
    radius:this.radius,
    opacity: 1,
    fill: this.fill,
    baseFill: this.fill,
    label: '',
    adder: 0,
    elevation: 0,
    isoLength: 0,
    calcLength: 0,
    detailScale: null,
    linePattern: this.linePattern,
    styleId: 'default',
    circleStyle: this.circleStyle
  } as ICircleOptions;
}

  constructor(fabricExtensionsService: FabricExtensionsService) {
    fabricExtensionsService.initialize();
  }

  ngOnInit(): void {
    this.canvas = new fabric.StaticCanvas('point-style-viewer-canvas');
    this.canvas.add(
        new fabric.Circle(this.circleOptions),
    );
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
