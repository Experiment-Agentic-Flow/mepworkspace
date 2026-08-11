import {
  Component,
  computed,
  EventEmitter,
  inject,
  Input,
  Output,
  Signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-container-switcher',
  templateUrl: './takeoff-container-switcher.component.html',
  styleUrls: ['./takeoff-container-switcher.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffContainerSwitcherComponent {
  @Input() containerType: TakeoffContainerType;
  @Input() hasGraphicalTakeoff: boolean;
  @Output() itemSelected = new EventEmitter<string>();

  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly CoreTakeoffApi = inject(CoreTakeoffApi);

  readonly isAutoFittingsEnabled: Signal<boolean> = computed(() => {
    const automaticFittingsEnabled = this.featureFlagsApi.getFlagStatus('TruEst_AutomaticFittings');
    const estimate = this.estimatesApi.selectedEstimate();
    const drawing = this.drawingsApi.selectedDrawing();
    const isDrawingSelected = drawing?.id !== estimate?.id && !!drawing?.id;
    const isLengthMeasure = this.CoreTakeoffApi.activeTakeoff()?.measureType === ItemMeasureType.Length;
    return automaticFittingsEnabled() && isDrawingSelected && isLengthMeasure;
  });

  onSelectItemId(id: string) {
    this.itemSelected.emit(id);
  }

  get takeoffContainerType() {
    return TakeoffContainerType;
  }
}
