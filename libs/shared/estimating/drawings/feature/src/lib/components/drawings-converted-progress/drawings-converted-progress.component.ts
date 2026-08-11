import { Component, computed, inject, OnDestroy, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConvertedDrawingStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxPopoverModule } from 'devextreme-angular';
import { DrawingConversionSummaryComponent } from '../drawings-conversion-summary/drawing-conversion-summary.component';

@Component({
  selector: 'mep-drawings-converted-progress',
  imports: [TranslocoDirective, DrawingConversionSummaryComponent, DxPopoverModule],
  templateUrl: './drawings-converted-progress.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./drawings-converted-progress.component.scss'],
})
export class DrawingsConvertedProgressComponent implements OnDestroy {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);

  readonly drawingsToUpload = signal(0);
  readonly drawingsUploaded = signal(0);

  readonly currentProgressStyle = computed(() => {
    const percentageCompleted = (this.drawingsUploaded() / this.drawingsToUpload()) * 100;
    return `conic-gradient(#0063A3 ${percentageCompleted * 3.6}deg, #ededed 0deg)`;
  });

  drawingConversionResults: ConvertedDrawingStatus[] = [];
  drawingRecentlyFailedConversionResults: ConvertedDrawingStatus[] = [];
  isConversionPopoverVisible = false;
  readonly showConvertedDrawingsProgress = signal(false);
  readonly showDrawingConversionSummary = signal(false);

  constructor() {
    let showDrawingConversionSummarySuccess = false;

    this.drawingsFacade.drawingsConverted$.pipe(takeUntilDestroyed()).subscribe((convertedDrawings) => {
      this.drawingConversionResults = convertedDrawings;
      this.drawingsUploaded.set(convertedDrawings.length);

      this.drawingRecentlyFailedConversionResults = convertedDrawings.filter((d) => !d.completedSuccessfully);

      if (this.drawingsToUpload() > 0 && this.drawingsUploaded() === this.drawingsToUpload()) {
        const drawingsSuccessfullyConvertedCount = convertedDrawings.filter((d) => d.completedSuccessfully).length;
        if (drawingsSuccessfullyConvertedCount === this.drawingsToUpload()) {
          this.toastService.success(
            `${drawingsSuccessfullyConvertedCount} ${this.translocoService.translate('drawingsFeature.drawings.drawingsSuccessfullyConverted')}`
          );
        } else {
          this.toastService.error(
            `${this.drawingRecentlyFailedConversionResults.length} ${this.translocoService.translate('drawingsFeature.drawings.drawingsFailedConversion')}`
          );
        }

        this.showConvertedDrawingsProgress.set(false);
        this.showDrawingConversionSummary.set(true);
        showDrawingConversionSummarySuccess = true;
        this.drawingsFacade.resetTotalDrawingsToConvert();
      }
    });

    this.drawingsFacade.totalDrawingsToConvert$.pipe(takeUntilDestroyed()).subscribe((totalDrawingsToConvert) => {
      this.drawingsToUpload.set(totalDrawingsToConvert);
      if (totalDrawingsToConvert === 0) {
        if (
          this.drawingRecentlyFailedConversionResults.length > 0 ||
          (showDrawingConversionSummarySuccess && this.drawingConversionResults.length > 0)
        ) {
          this.showDrawingConversionSummary.set(true);
        }
      } else {
        this.showDrawingConversionSummary.set(false);
      }
      this.showConvertedDrawingsProgress.set(totalDrawingsToConvert > 0);
    });
  }

  ngOnDestroy(): void {
    this.drawingsFacade.resetTotalDrawingsToConvert();
  }

  onTogglePopover(hideEvent?: boolean) {
    if (this.drawingRecentlyFailedConversionResults.length !== 0) {
      hideEvent
        ? (this.isConversionPopoverVisible = false)
        : (this.isConversionPopoverVisible = !this.isConversionPopoverVisible);
    }
  }

  dismissFailedConversionSummary() {
    this.drawingsFacade.dismissFailedConversionSummary();
    this.isConversionPopoverVisible = false;
  }
}
