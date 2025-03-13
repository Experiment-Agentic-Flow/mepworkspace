import { Component, Input, OnDestroy, OnInit, Signal } from '@angular/core';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../custom-items-flags';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
  providers: [CreateCustomItemPanelFacade],
  standalone: false,
})
export class CreateCustomItemPanelComponent implements OnInit, OnDestroy { 
  @Input() isAutoFittingsEnabled = false;

  readonly hasTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );
  currency$: Observable<string>;
  editAssemblyFF = false;
  
  private unsubscribe$ = new Subject<void>();

  constructor(
    private takeoffStateService: StateService,
    private customItemsPanelFacade: CreateCustomItemPanelFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }

  onTakeoffCommitted() {
    this.customItemsPanelFacade.takeoffCommitted();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
