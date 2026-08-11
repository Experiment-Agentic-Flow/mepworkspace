import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';

@Component({
  selector: 'twineworkspace-takeoff-calculator-new-graphicalview',
  templateUrl: './takeoff-calculator-new-graphicalview.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./takeoff-calculator-new-graphicalview.component.scss'],
})
export class TakeoffCalculatorNewGraphicalviewComponent {
  selectedEstimateItem = input<EstimateItemModel | undefined>(undefined);

  description = computed(() => this.selectedEstimateItem()?.description ?? '');
}
