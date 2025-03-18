import { Component, inject, Input, OnInit, Signal } from '@angular/core';
import { CustomItemsTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../custom-items-flags';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
  providers: [CustomItemsTakeoffPanelFacade],
  standalone: false,
})
export class CustomItemsTakeoffPanelComponent implements OnInit {
  private featureFlagsApi = inject(FeatureFlagsApi);

  @Input() isAutoFittingsEnabled = false;
  currency$: Observable<string>;

  readonly isTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );

  constructor(
    private takeoffStateService: StateService,
    private customItemsTakeoffPanelFacade: CustomItemsTakeoffPanelFacade
  ) { }

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }

  onTakeoffCommitted() {
    this.customItemsTakeoffPanelFacade.takeoffCommitted();
  }
}
