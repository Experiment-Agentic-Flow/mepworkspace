import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnChanges,
  ViewChild,
} from '@angular/core';
import { PointStyleRenderer, PointStyleToRender } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Component({
  selector: 'mep-point-style-viewer',
  templateUrl: './point-style-viewer.component.html',
  styleUrls: ['./point-style-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PointStyleViewerComponent implements OnChanges, AfterViewInit {
  readonly DEFAULT_STROKE_WIDTH = 1;
  readonly DEFAULT_COLOR = 'black';

  @Input() circleStyle: string;
  @Input() symbolPointId: string;
  @Input() fill: string;
  @Input() strokeColor: string;
  @Input() strokeWidth: number;
  @Input() radius: number;
  @Input() height = 44;
  @Input() width = 44;

  @ViewChild('canvas') canvasElementRef: ElementRef<HTMLCanvasElement>;
  private ctx: CanvasRenderingContext2D;
  private animationFrame: number;

  constructor(private ngZone: NgZone, private pointStyleRenderer: PointStyleRenderer) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.ctx = this.canvasElementRef.nativeElement.getContext('2d');
      this.ctx.translate(this.width / 2, this.height / 2);

      this.initialize();
    });
  }

  ngOnChanges(): void {
    this.ngZone.runOutsideAngular(() => {
      if (this.ctx) {
        this.initialize();
      }
    });
  }

  private initialize() {
    cancelAnimationFrame(this.animationFrame);

    this.animationFrame = requestAnimationFrame(() => {
      // ensure strokeWidth to size ratio is retained and fit canvas width/height
      const maxSize = Math.min(this.width, this.height) - 2; // 2px padding to account for canvas anti-aliasing
      let size = maxSize;
      let strokeWidth = this.buildStrokeWidth(size);
      const fit = (size + strokeWidth) / maxSize;
      size /= fit;
      strokeWidth /= fit;

      const renderCanvas = { ctx: this.ctx };

      const renderStyle: PointStyleToRender = {
        size,
        circleStyle: this.circleStyle,
        symbolPointId: this.symbolPointId,
        fill: this.fill || this.DEFAULT_COLOR,
        stroke: {
          color: this.strokeColor || this.DEFAULT_COLOR,
          width: strokeWidth,
        },
        cacheMissCallback: () => {
          cancelAnimationFrame(this.animationFrame);
          this.animationFrame = requestAnimationFrame(() => {
            this.render(renderCanvas, renderStyle);
          });
        },
      };

      this.render(renderCanvas, renderStyle);
    });
  }

  private render(renderCanvas: { ctx: CanvasRenderingContext2D }, renderStyle: PointStyleToRender) {
    renderCanvas.ctx.clearRect(-this.width / 2, -this.height / 2, this.width, this.height);
    this.pointStyleRenderer.render(renderCanvas, renderStyle);
  }

  /**
   * If both stroke width and radius values are given, will return scaled
   * stroke width to actual size; otherwise returns given or default.
   */
  private buildStrokeWidth(actualSize: number) {
    const givenStrokeWidth = Math.floor(this.strokeWidth);
    if (isNaN(givenStrokeWidth)) {
      return this.DEFAULT_STROKE_WIDTH;
    }

    const givenSize = Math.floor(this.radius) * 2;
    if (!givenSize) {
      return givenStrokeWidth;
    }

    return givenStrokeWidth * (actualSize / givenSize);
  }
}
