import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, NavigationSkipped, NavigationStart, Router } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { Observable, Subject, combineLatest } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade]
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffBottomPanelComponent) takeoffBottomPanel: TakeoffBottomPanelComponent;

  isDestroyed$ = new Subject<void>();

  disableTakeoff = false;
  isSaveEditedAssembliesEnabled: boolean;
  activeBottomPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.AuditTrail;

  constructor(
    private router: Router,
    private stateService: StateService,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private takeoffPanelFacade: TakeoffPanelFacade,
  ) {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(() => {
        if (this.takeoffBottomPanel.activeToolbarItem !== ToolbarOptions.AuditTrail) {
          this.takeoffBottomPanel.activeToolbarItem = ToolbarOptions.AuditTrail;
          this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
        }
      });
  }

  ngOnInit() {
    this.takeoffPanelFacade.isTakeoffPanelOpenForEdit$.pipe(
      takeUntil(this.isDestroyed$)).subscribe((isTakeoffPanelOpenForEdit) => {
        this.disableTakeoff = isTakeoffPanelOpenForEdit;
    });

    this.stateService.featureSaveEditedAssembly$.pipe(take(1)).subscribe((feature) => this.isSaveEditedAssembliesEnabled = feature);
  }

  private setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    this.activeBottomPanel = panel;
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  onTakeoffToolbarMenuClicked(panelType: TakeoffBottomPanelType) {
    this.setActiveBottomPanel(panelType);
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
