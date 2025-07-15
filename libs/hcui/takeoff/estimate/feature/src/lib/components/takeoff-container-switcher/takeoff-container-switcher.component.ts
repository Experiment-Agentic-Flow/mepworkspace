import { Component, EventEmitter, Input, Output, computed, inject, Signal } from '@angular/core';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-takeoff-container-switcher',
  templateUrl: './takeoff-container-switcher.component.html',
  styleUrls: ['./takeoff-container-switcher.component.scss'],
  standalone: false,
})
export class TakeoffContainerSwitcherComponent {
  @Input() panelType: TakeoffBottomPanelType;
  @Input() hasGraphicalTakeoff: boolean;
  @Output() itemSelected = new EventEmitter<string>();

  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly coreTakeoffFacade = inject(CoreTakeoffFacade);

  readonly isAutoFittingsEnabled: Signal<boolean> = computed(() => {
    const automaticFittingsEnabled = this.featureFlagsApi.getFlagStatus('TruEst_AutomaticFittings');
    const estimate = this.estimatesApi.selectedEstimate();
    const drawing = this.drawingsApi.selectedDrawing();
    const isDrawingSelected = drawing?.id !== estimate?.id;
    const isLengthMeasure = this.coreTakeoffFacade.activeTakeoff()?.measureType === ItemMeasureType.Length;
    return automaticFittingsEnabled() && isDrawingSelected && isLengthMeasure;
  });

  onSelectItemId(id: string) {
    this.itemSelected.emit(id);
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
