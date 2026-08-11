import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { BehaviorSubject } from 'rxjs';
import { distinctUntilChanged, filter } from 'rxjs/operators';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateTakeoffComponent {
  disableTakeoff = false;
  activeContainer: TakeoffContainerType = TakeoffContainerType.AuditTrail;

  private readonly coreTakeoffApi = inject(CoreTakeoffApi);
  private readonly router = inject(Router);
  private readonly customItemTakeoffFacade = inject(CustomItemsTakeoffFacade);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);
  private separateWindowsModeSubject = new BehaviorSubject<boolean>(false);

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        if (this.activeContainer !== TakeoffContainerType.AuditTrail) {
          this.setActiveContainer(TakeoffContainerType.AuditTrail);
        }
      });

    this.splitWindowDrawingFacade.isWindowDrawingDetached$
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((isDetached) => {
        // Set the separate windows mode based on whether windows are separate or combined
        this.separateWindowsModeSubject.next(isDetached);
      });

    this.coreTakeoffApi.takeoffStarted$.pipe(takeUntilDestroyed()).subscribe((takeoff) => {
      this.disableTakeoff = takeoff.isLinked;
    });
  }

  toggleSeparateWindowsMode(enable: boolean) {
    this.separateWindowsModeSubject.next(enable);
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  onTakeoffToolbarMenuClicked(containerType: TakeoffContainerType) {
    this.setActiveContainer(containerType);
  }

  onSelectItemIdFromAuditTrail(id: string | null | undefined) {
    // Only forward if id is a non-empty string
    if (typeof id === 'string' && id.trim().length > 0) {
      this.splitWindowDrawingFacade.selectAnnotationByEstimateLineItemId(id);
    }
  }

  private setActiveContainer(container: TakeoffContainerType) {
    this.activeContainer = container;
  }
}
