import { Component, computed, input, Input, InputSignal, ChangeDetectionStrategy } from '@angular/core';
import { ConvertedDrawingStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-drawing-conversion-summary',
  imports: [TranslocoDirective],
  templateUrl: './drawing-conversion-summary.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./drawing-conversion-summary.component.scss'],
})
export class DrawingConversionSummaryComponent {
  @Input() selected: boolean = false;

  readonly drawingConversionResults: InputSignal<ConvertedDrawingStatus[]> = input([]);
  readonly drawingRecentlyFailedConversionResults: InputSignal<ConvertedDrawingStatus[]> = input([]);

  readonly drawingsConvertedSuccessfully = computed(() => {
    return this.drawingConversionResults().filter((x) => x.completedSuccessfully).length;
  });

  readonly drawingConversionsFailed = computed(() => {
    return this.drawingConversionResults().filter((x) => !x.completedSuccessfully).length;
  });
}
