import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContainerComponent } from '../../components/takeoff-container/takeoff-container.component';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffContainerComponent) takeoffBottomPanel: TakeoffContainerComponent;

  isDestroyed$ = new Subject<void>();

  disableTakeoff = false;
  isSaveEditedAssembliesEnabled: boolean;
  activeBottomPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.AuditTrail;

  constructor(
    private router: Router,
    private stateService: StateService,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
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
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.isDestroyed$)).subscribe((takeoff) => {
      this.disableTakeoff = takeoff.isLinked;
    });
    this.stateService.featureSaveEditedAssembly$
      .pipe(take(1))
      .subscribe((feature) => (this.isSaveEditedAssembliesEnabled = feature));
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
