import { Component, computed, input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';

@Component({
  selector: 'twineworkspace-takeoff-calculator-new-spreadsheetview',
  templateUrl: './takeoff-calculator-new-spreadsheetview.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./takeoff-calculator-new-spreadsheetview.component.scss'],
})
export class TakeoffCalculatorNewSpreadsheeviewComponent implements OnInit {
  containerHeight = input<number>(0);
  heightWithoutVariables = input<number>(0);
  titleHeight = input<number>(0);
  estimateItem = input<EstimateItem | undefined>(undefined);

  description = computed(() => this.estimateItem()?.description ?? '');

  ngOnInit(): void {}

  get componentHeight(): string {
    if (!this.heightWithoutVariables()) {
      return '800px';
    }

    let height = '800px';

    if (this.containerHeight()) {
      height = this.containerHeight() - this.heightWithoutVariables() + 'px';
    }

    return height;
  }
}
