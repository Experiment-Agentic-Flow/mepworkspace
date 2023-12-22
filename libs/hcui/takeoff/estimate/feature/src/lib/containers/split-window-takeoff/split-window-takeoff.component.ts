import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { TakeoffBottomPanelType } from 'libs/hcui/takeoff/estimate/model/src/lib/models/takeoff-bottom-panel-type.model';
import { Observable, combineLatest, filter, map, takeUntil } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-split-window-takeoff',
  templateUrl: './split-window-takeoff.component.html',
  styleUrls: ['./split-window-takeoff.component.scss'],
})
export class SplitWindowTakeoffComponent implements OnInit {
  activeBottomPanel: TakeoffBottomPanelType;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  private readonly destroy: DestroyRef = inject(DestroyRef);

  constructor(private stateService: StateService) {
     this.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
  }

  ngOnInit(): void {
    this.showHvacTakeoff$ = combineLatest([
      this.stateService.hvacIndustryEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter(([hvacIndustryEnabled, selectedEstimate]) => Boolean(selectedEstimate)),
      takeUntilDestroyed(this.destroy),
      map(([hvacIndustryEnabled, selectedEstimate]) => {
        return hvacIndustryEnabled && selectedEstimate.industry === DiscriminatorIndustry.HVAC;
      })
    );

    this.showAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter(([isAssembliesTakeoffEnabled, selectedEstimate]) => Boolean(selectedEstimate)),
      takeUntilDestroyed(this.destroy),
      map(([isAssembliesTakeoffEnabled, selectedEstimate]) => {
        return isAssembliesTakeoffEnabled && selectedEstimate.industry !== DiscriminatorIndustry.HVAC;
      })
    );

    this.showEstimateAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
      this.stateService.featureSaveEditedAssembly$,      
    ]).pipe(
      filter(([_, selectedEstimate, featureSaveEditedAssembly]) => Boolean(selectedEstimate)),
      takeUntilDestroyed(this.destroy),
      map(([isAssembliesTakeoffEnabled, selectedEstimate, featureSaveEditedAssembly]) => {
        return isAssembliesTakeoffEnabled && featureSaveEditedAssembly;
      })
    );

  }

  onTakeOffToolbarSearch() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Library);
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Favorites);
  }

  onTakeOffToolbarAddCustomItem() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.CustomItem);
  }

  onTakeOffToolbarAuditTrail() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
  }

  onTakeoffToolbarHvacTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.HVAC);
  }

  onTakeoffToolbarAssembliesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Assemblies);
  }

  onTakeoffToolbarEstimateAssembliesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.EstimateAssemblies);
  }

  setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    this.activeBottomPanel = panel;
  }
}
