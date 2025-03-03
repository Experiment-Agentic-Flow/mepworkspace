import { Component, EventEmitter, Input, OnInit, Output, Signal } from '@angular/core';
import { DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { Observable, combineLatest, filter, map, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-takeoff-container',
  templateUrl: './takeoff-container.component.html',
  styleUrls: ['./takeoff-container.component.scss'],
  standalone: false
})
export class TakeoffContainerComponent implements OnInit {
  @Input() activePanel: TakeoffBottomPanelType;
  @Input() isPanelOpen = true;
  @Input() isQuantityReadOnly: boolean;
  @Input() showNextButton = false;
  @Input() isAddTakeoffDisabled = false;
  @Input() allowCombinePrimaryDrawing = false;
  @Input() isTakeoffBottomPanelDisabled = false;
  @Input() hasGraphicalTakeoff = false;

  @Output() onTakeoffToolbarMenuClicked = new EventEmitter<TakeoffBottomPanelType>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();
  @Output() duplicateItemPanelOpenChangeFromAuditTrail = new EventEmitter<boolean>();

  readonly hvacIndustryEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_HVAC); 
  readonly designationsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_Designations); 
  summaryRouterLink = '/summary';
  activeToolbarItem: ToolbarOptions;
  featureAutomaticFittings: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_AutomaticFittings);
  isAutoFittingsEnabled$: Observable<boolean>;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  showRecommendedTakeoff$: Observable<boolean>;
  readonly recommendedTakeoffEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_RecommendedProducts);

  constructor(
    private stateService: StateService, 
    coreTakeoffFacade: CoreTakeoffFacade,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    const isDrawingSelected$ = stateService.selectedDrawing$.pipe(
      withLatestFrom(stateService.selectedEstimateId$),
      map(([drawing, estimateId]) => {
        return drawing.id !== estimateId;
      })
    );

    this.isAutoFittingsEnabled$ = combineLatest<[boolean, boolean]>([
      isDrawingSelected$,
      coreTakeoffFacade.activeTakeoff$.pipe(map((takeoff) => takeoff?.measureType === ItemMeasureType.Length)),
    ]).pipe(
      map(([isDrawingSelected, isLengthMeasure]) => {
        return this.featureAutomaticFittings() && isDrawingSelected && isLengthMeasure;
      })
    );
  }

  ngOnInit() {
    this.setInitialActiveToolbarItem();

    this.showHvacTakeoff$ = this.stateService.selectedEstimate$.pipe(
      map((selectedEstimate) => this.hvacIndustryEnabled() && selectedEstimate && selectedEstimate?.industry === DiscriminatorIndustry.HVAC)
    );

    this.showAssembliesTakeoff$ = this.stateService.selectedEstimate$.pipe(
      map((selectedEstimate) => {
        return selectedEstimate?.industry !== DiscriminatorIndustry.HVAC;
      })
    );

    this.showEstimateAssembliesTakeoff$ = this.stateService.selectedEstimate$.pipe(
      filter((selectedEstimate) => Boolean(selectedEstimate)),
      map((selectedEstimate) => {
        return Boolean(selectedEstimate);
      })
    );

    this.showRecommendedTakeoff$ = combineLatest([
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter((selectedEstimate) => Boolean(selectedEstimate)),
      map(([selectedEstimate]) => {
        return selectedEstimate.industry === DiscriminatorIndustry.Electrical && this.recommendedTakeoffEnabled();
      })
    );
  }

  setInitialActiveToolbarItem() {
    this.activeToolbarItem = ToolbarOptions.AuditTrail;
  }

  onActiveToolbarItemChange(toolbarItem: ToolbarOptions) {
    
    switch (toolbarItem) {
      case ToolbarOptions.Favorites:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.Favorites);
        break;
      case ToolbarOptions.AuditTrail:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.AuditTrail);
        break;
      case ToolbarOptions.CustomItem:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.CustomItem);
        break;
      case ToolbarOptions.Search:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.Library);
        break;
      case ToolbarOptions.Assemblies:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.Assemblies);
        break;
      case ToolbarOptions.EstimateAssemblies:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.EstimateAssemblies);
        break;
      case ToolbarOptions.HVAC:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.HVAC);
        break;
      case ToolbarOptions.Recommended:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.Recommended);
        break;
      case ToolbarOptions.Designations:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffBottomPanelType.Designations);
        break;
    }
  }

  onSelectItemId(id: string) {
    this.selectItemIdFromAuditTrail.emit(id);
  }

  onDuplicateItemPanelOpenChangeFromAuditTrail(isOpen: boolean) {
    this.duplicateItemPanelOpenChangeFromAuditTrail.emit(isOpen);
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
