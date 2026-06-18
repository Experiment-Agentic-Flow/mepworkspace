import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTooltipModule } from 'devextreme-angular';

@Component({
  selector: 'mep-drawings-page-card-footer',
  imports: [
    AngularSvgIconModule,
    TranslocoPipe,
    TranslocoDatePipe,
    SharedUserInterfaceMepSpinnerModule,
    DxTooltipModule,
  ],
  template: `
    @if (hasAiTakeoff()) {
      <dx-tooltip [target]="aiIconContainer" showEvent="dxhoverstart" hideEvent="dxhoverend" position="top">
        <div *dxTemplate="let data of 'content'">
          {{
            (hasPendingAiTakeoff()
              ? 'drawingsFeature.runAIOnDrawings.automateTakeoffInProgress'
              : 'drawingsFeature.runAIOnDrawings.automateTakeoffProcessCompleted'
            ) | transloco
          }}
        </div>
      </dx-tooltip>
    }
    @if (drawing().hasAnnotations) {
      <dx-tooltip [target]="annotationIconContainer" showEvent="dxhoverstart" hideEvent="dxhoverend" position="top">
        <div *dxTemplate="let data of 'content'">
          {{ 'drawingsFeature.newDrawingList.hasAnnotationsTitle' | transloco }}
        </div>
      </dx-tooltip>
    }

    <span>
      {{ 'drawingsFeature.newDrawingList.uploaded' | transloco }}
      {{ drawing().createdDate | translocoDate: { year: 'numeric', month: '2-digit', day: '2-digit' } : activeLang }}
    </span>
    <div
      #aiIconContainer
      class="icon"
      [attr.data-testId]="hasPendingAiTakeoff() ? 'pending-ai-takeoff-icon' : 'done-ai-takeoff-icon'"
      [class.pending]="hasPendingAiTakeoff()"
      [mepSpinner]="hasPendingAiTakeoff()"
      mepSpinnerSize="small"
    >
      @if (hasAiTakeoff()) {
        <svg-icon src="assets/shared/images/ai-stars.svg" [svgStyle]="{ width: '16px', height: '16px' }" />
      }
    </div>
    <div
      #annotationIconContainer
      class="icon"
      [attr.data-test-id]="drawing().hasAnnotations ? 'has-annotations-icon' : 'no-annotations-icon'"
    >
      @if (drawing().hasAnnotations) {
        <svg-icon src="assets/estimation/images/has-annotations.svg" [svgStyle]="{ width: '16px', height: '16px' }" />
      }
    </div>
  `,
  styleUrl: './drawings-page-card.footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageCardFooterComponent {
  private readonly autocountApi = inject(AutocountApi);
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly translocoService = inject(TranslocoService);

  readonly activeLang = this.translocoService.getActiveLang();

  readonly drawingId = input.required<string>();

  readonly drawing = computed(() => this.drawingsFacade.allActiveDrawings().find((d) => d.id === this.drawingId()));

  private readonly doneAIDetections = toSignal(this.autocountApi.doneAIDetections$);
  private readonly pendingAIDetections = toSignal(this.autocountApi.pendingAIDetections$);

  readonly hasPendingAiTakeoff = computed(() => {
    const drawingUrl = this.drawing().pngPath;
    return this.pendingAIDetections().some((d) => d.drawingUrl === drawingUrl);
  });

  readonly hasAiTakeoff = computed(() => {
    if (this.hasPendingAiTakeoff()) {
      return true;
    }

    const drawingUrl = this.drawing().pngPath;
    return this.doneAIDetections().some((d) => d.drawingUrl === drawingUrl);
  });
}
