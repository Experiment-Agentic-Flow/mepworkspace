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
import {
  PointStyleRenderer,
  PointStyleToRender,
  SvgRenderer,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Component({
  selector: 'mep-point-style-viewer',
  templateUrl: './point-style-viewer.component.html',
  styleUrls: ['./point-style-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class PointStyleViewerComponent implements OnChanges, AfterViewInit {
  readonly DEFAULT_STROKE_WIDTH = 1;
  readonly DEFAULT_COLOR = 'black';

  @Input() circleStyle: string;
  @Input() symbolPointId: string;
  @Input() svgContent: string;

  @Input() fill: string;
  @Input() strokeColor: string;
  @Input() strokeWidth: number;
  @Input() radius: number;
  @Input() height = 44;
  @Input() width = 44;

  @ViewChild('canvas') canvasElementRef: ElementRef<HTMLCanvasElement>;
  private ctx: CanvasRenderingContext2D;
  private animationFrame: number;

  constructor(
    private ngZone: NgZone,
    private pointStyleRenderer: PointStyleRenderer,
    private svgRenderer: SvgRenderer
  ) {}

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

      const fill = this.fill || this.DEFAULT_COLOR;
      const strokeColor = this.strokeColor || this.DEFAULT_COLOR;

      const renderCanvas = { ctx: this.ctx };

      if (this.svgContent) {
        this.renderSvgContent(renderCanvas, this.svgContent, size, fill, strokeColor);
      } else {
        const renderStyle: PointStyleToRender = {
          size,
          circleStyle: this.circleStyle,
          symbolPointId: this.symbolPointId,
          fill,
          stroke: {
            color: strokeColor,
            width: strokeWidth,
          },
          cacheMissCallback: () => {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = requestAnimationFrame(() => {
              this.renderCircleStyled(renderCanvas, renderStyle);
            });
          },
        };
        this.renderCircleStyled(renderCanvas, renderStyle);
      }
    });
  }

  private renderCircleStyled(renderCanvas: { ctx: CanvasRenderingContext2D }, renderStyle: PointStyleToRender) {
    this.clearCanvas(renderCanvas);
    this.pointStyleRenderer.render(renderCanvas, renderStyle);
  }

  private renderSvgContent(
    renderCanvas: { ctx: CanvasRenderingContext2D },
    svgContent: string,
    size: number,
    fill: string,
    strokeColor: string
  ) {
    this.clearCanvas(renderCanvas);
    this.svgRenderer.setCanvasContext(renderCanvas.ctx);
    this.svgRenderer.renderFromString(svgContent, size, fill, strokeColor);
  }

  private clearCanvas(renderCanvas: { ctx: CanvasRenderingContext2D }) {
    renderCanvas.ctx.clearRect(-this.width / 2, -this.height / 2, this.width, this.height);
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
