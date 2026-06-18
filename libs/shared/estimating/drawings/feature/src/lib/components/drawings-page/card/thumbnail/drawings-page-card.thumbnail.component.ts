import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-drawings-page-card-thumbnail',
  imports: [],
  host: {
    '[class.selected]': 'selectedDrawingIds().has(drawingId())',
  },
  template: `
    <figure data-test-id="drawing-thumbnail" (click)="openDrawing()">
      <canvas #thumbnailCanvas></canvas>
      <figcaption>
        <span>{{ 'Open' }}</span>
      </figcaption>
    </figure>
  `,
  styleUrl: './drawings-page-card.thumbnail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageCardThumbnailComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);

  private readonly thumbnailCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('thumbnailCanvas');
  private readonly thumbnailCanvasCtx = computed(() => this.thumbnailCanvas().nativeElement.getContext('2d'));

  readonly drawingId = input.required<string>();

  readonly selectedDrawingIds = this.drawingsFacade.selectedDrawingIds;
  private readonly drawing = computed(() =>
    this.drawingsFacade.allActiveDrawings().find((d) => d.id === this.drawingId())
  );

  private readonly isDigitalDrawing = computed(() => this.drawing().pngPath || this.drawing().imagePath);

  private readonly thumbnailPath = computed(() => this.drawing().thumbnailPath);
  private readonly rotation = computed(() => {
    let rotation = this.drawing().rotation;
    if (this.drawing().transformMatrix) {
      const matrix = this.drawing().transformMatrix;
      const angleRad = Math.atan2(matrix.b, matrix.a);
      rotation = (angleRad * 180) / Math.PI;
    }
    return rotation;
  });

  constructor() {
    effect(() => {
      const ctx = this.thumbnailCanvasCtx();

      ctx.canvas.width = 139;
      ctx.canvas.height = 98;

      const thumbnailPath = this.thumbnailPath();
      if (thumbnailPath) {
        this.renderThumbnailPath(thumbnailPath, ctx);
      } else if (!this.isDigitalDrawing()) {
        this.renderPhysicalThumbnail(ctx);
      }
    });
  }

  private renderThumbnailPath(thumbnailPath: string, ctx: CanvasRenderingContext2D) {
    const rotationDeg = this.rotation();
    const img = new Image();
    img.src = thumbnailPath;
    img.onload = () => {
      const canvasWidth = ctx.canvas.width;
      const canvasHeight = ctx.canvas.height;

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.save();

      ctx.translate(canvasWidth / 2, canvasHeight / 2);

      const rotationRad = rotationDeg * (Math.PI / 180);
      ctx.rotate(rotationRad);

      const sin = Math.abs(Math.sin(rotationRad));
      const cos = Math.abs(Math.cos(rotationRad));

      const boundingBoxWidth = img.width * cos + img.height * sin;
      const boundingBoxHeight = img.width * sin + img.height * cos;

      const scale = Math.min(canvasWidth / boundingBoxWidth, canvasHeight / boundingBoxHeight);
      const newWidth = img.width * scale;
      const newHeight = img.height * scale;

      ctx.drawImage(img, -newWidth / 2, -newHeight / 2, newWidth, newHeight);

      ctx.restore();
    };
  }

  private renderPhysicalThumbnail(ctx: CanvasRenderingContext2D) {
    const img = new Image();
    img.src = 'assets/estimation/images/physical-drawing.svg';
    img.onload = () => {
      const canvasWidth = ctx.canvas.width;
      const canvasHeight = ctx.canvas.height;

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      const newHeight = 44;
      const scale = newHeight / img.height;
      const newWidth = img.width * scale;

      const lineHeight = 15;
      const textGap = 2 + lineHeight / 2;
      const fontSize = 10;
      const groupHeight = newHeight + textGap + fontSize;

      const x = (canvasWidth - newWidth) / 2;
      const y = (canvasHeight - groupHeight) / 2;

      ctx.drawImage(img, x, y, newWidth, newHeight);

      ctx.font = `${fontSize}px Open Sans`;
      ctx.fillStyle = '#464B52';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.translocoService.translate('sharedGraphicalTakeoffFeature.drawings.physicalDrawing'),
        canvasWidth / 2,
        y + newHeight + textGap
      );
    };
  }

  openDrawing() {
    this.drawingsFacade.selectDrawing(this.drawingId());
    this.router.navigate(['/graphical-takeoff']);
  }
}
