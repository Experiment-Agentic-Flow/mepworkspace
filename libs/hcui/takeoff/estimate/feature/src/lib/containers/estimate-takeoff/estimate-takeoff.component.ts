import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { TakeoffContainerComponent } from '../../components/takeoff-container/takeoff-container.component';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
  standalone: false
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffContainerComponent) takeoffContainer: TakeoffContainerComponent;

  isDestroyed$ = new Subject<void>();

  disableTakeoff = false;
  activeBottomPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.AuditTrail;

  constructor(
    private router: Router,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(() => {
        if (this.takeoffContainer.activeToolbarItem !== ToolbarOptions.AuditTrail) {
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
          this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
        }
      });
  }

  ngOnInit() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.isDestroyed$)).subscribe((takeoff) => {
      this.disableTakeoff = takeoff.isLinked;
    });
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
