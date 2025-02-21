import { Component, computed, input, Input, InputSignal } from '@angular/core';
import { ConvertedDrawingStatus } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-drawing-conversion-summary',
  templateUrl: './drawing-conversion-summary.component.html',
  styleUrls: ['./drawing-conversion-summary.component.scss'],
  standalone: false
})
export class DrawingConversionSummaryComponent {
  @Input() selected: boolean = false;

  readonly drawingConversionResults: InputSignal<ConvertedDrawingStatus[]> = input([]);
  readonly drawingRecentlyFailedConversionResults: InputSignal<ConvertedDrawingStatus[]> = input([]);

  readonly drawingsConvertedSuccessfully = computed(() => {
    return this.drawingConversionResults().filter(x => x.completedSuccessfully).length;
  });


  readonly drawingConversionsFailed  = computed(() => {
    return this.drawingConversionResults().filter(x => !x.completedSuccessfully).length;
  });
}
