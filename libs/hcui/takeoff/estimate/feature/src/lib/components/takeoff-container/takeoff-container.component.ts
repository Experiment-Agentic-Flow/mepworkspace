import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { Observable, combineLatest, filter, map, take, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-container',
  templateUrl: './takeoff-container.component.html',
  styleUrls: ['./takeoff-container.component.scss'],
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

  summaryRouterLink = '/summary';
  auditTrailGridStoreKey = 'graphical-audit-trail-grid';
  activeToolbarItem: ToolbarOptions;
  isAutoFittingsEnabled$: Observable<boolean>;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  showRecommendedTakeoff$: Observable<boolean>;
  isSaveEditedAssembliesEnabled: boolean;

  constructor(private stateService: StateService, coreTakeoffFacade: CoreTakeoffFacade) {
    const isDrawingSelected$ = stateService.selectedDrawing$.pipe(
      withLatestFrom(stateService.selectedEstimateId$),
      map(([drawing, estimateId]) => {
        return drawing.id !== estimateId;
      })
    );

    this.isAutoFittingsEnabled$ = combineLatest<[boolean, boolean, boolean]>([
      stateService.featureAutomaticFittings$,
      isDrawingSelected$,
      coreTakeoffFacade.activeTakeoff$.pipe(map((takeoff) => takeoff?.measureType === ItemMeasureType.Length)),
    ]).pipe(
      map(([isAutoFittingsFeatureEnabled, isDrawingSelected, isLengthMeasure]) => {
        return isAutoFittingsFeatureEnabled && isDrawingSelected && isLengthMeasure;
      })
    );
  }

  ngOnInit() {
    this.setInitialActiveToolbarItem();

    this.showHvacTakeoff$ = combineLatest([
      this.stateService.hvacIndustryEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      map(([hvacIndustryEnabled, selectedEstimate]) => {
        return hvacIndustryEnabled && selectedEstimate && selectedEstimate?.industry === DiscriminatorIndustry.HVAC;
      })
    );

    this.showAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      map(([isAssembliesTakeoffEnabled, selectedEstimate]) => {
        return isAssembliesTakeoffEnabled && selectedEstimate?.industry !== DiscriminatorIndustry.HVAC;
      })
    );

    this.showEstimateAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
      this.stateService.featureSaveEditedAssembly$,
    ]).pipe(
      filter(([_, selectedEstimate, __]) => Boolean(selectedEstimate)),
      map(([isAssembliesTakeoffEnabled, _, featureSaveEditedAssembly]) => {
        return isAssembliesTakeoffEnabled && featureSaveEditedAssembly;
      })
    );

    this.showRecommendedTakeoff$ = combineLatest([
      this.stateService.selectedEstimate$,
      this.stateService.featureRecommendedTakeoff$,
    ]).pipe(
      filter(([selectedEstimate, _]) => Boolean(selectedEstimate)),
      map(([selectedEstimate, featureRecommendedTakeoff]) => {
        return selectedEstimate.industry === DiscriminatorIndustry.Electrical && featureRecommendedTakeoff;
      })
    );

    this.stateService.featureSaveEditedAssembly$
      .pipe(take(1))
      .subscribe((feature) => (this.isSaveEditedAssembliesEnabled = feature));
  }

  setInitialActiveToolbarItem() {
    this.activeToolbarItem = ToolbarOptions.AuditTrail;
    this.onActiveToolbarItemChange(this.activeToolbarItem);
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
