import { Injectable } from "@angular/core";
import { DrawingsFacade } from "@hcworkspace/drawings";
import { Observable, combineLatest, Subscription, of } from "rxjs";
import { map } from "rxjs/operators";
import { EstimatesFacade, LicenseFacade } from "@hcworkspace/persist";
import { TranslocoService } from "@ngneat/transloco";

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private translationSubscription: Subscription = Subscription.EMPTY;
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  menuEstimateSetupItems$: Observable<{ text: string, link: string, dataTest: string }[]>;

  constructor(private estimateFacade: EstimatesFacade, private drawingsFacade: DrawingsFacade, private licenseFacade: LicenseFacade, private translocoService: TranslocoService) {
    let menu;
    this.translationSubscription = this.translocoService.selectTranslateObject('menu').subscribe(result => menu = result);

    this.menuItems$ = combineLatest(estimateFacade.selectedEstimates$, drawingsFacade.allDrawings$, licenseFacade.featurePhysicalDrawings$,
      licenseFacade.featureScheduleItems$).pipe(
        map(([estimate, drawings, physicalDrawingsFeature, scheduleItemsFeature]) => {
          let showTicksheet;
          let drawingMenuItem;
          let otherMenuItems;

          if (!scheduleItemsFeature) {
            // User does NOT have TruEst_Schedule_Items feature flag
            showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;
            drawingMenuItem = [{ text: menu.drawings, link: '/drawings', dataTest: 'drawings-link' }];
            otherMenuItems = [
              { text: menu.systems, link: '/picklist', dataTest: 'systems-link' },
              { text: menu.takeoff, link: showTicksheet ? '/ticksheet' : '/takeoff', dataTest: 'takeoff-link' },
              { text: menu.summary, link: '/summary', dataTest: 'summary-link' },
              { text: menu.closeout, link: '/closeout', dataTest: 'closeout-link' }
            ]

            if (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0 && physicalDrawingsFeature === true) {
              return otherMenuItems;
            }
            else {
              return drawingMenuItem.concat(otherMenuItems);
            }
          }
          else {
            // User has TruEst_Schedule_Items feature flag
            showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;
            otherMenuItems = [
              { text: menu.estimateSetup, link: '/estimate-setup', dataTest: 'estimate-setup-link' },
              { text: menu.takeoff, link: showTicksheet ? '/ticksheet' : '/takeoff', dataTest: 'takeoff-link' },
              { text: menu.summary, link: '/summary', dataTest: 'summary-link' },
              { text: menu.closeout, link: '/closeout', dataTest: 'closeout-link' }
            ]

            if (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0 && physicalDrawingsFeature === true) {
              return otherMenuItems;
            }
            else {
              return otherMenuItems;
            }
          }
        }));

        this.menuEstimateSetupItems$ = of([
          {text:"Drawings", link: 'estimate-setup/drawings', dataTest: 'drawings-link'  },
          {text:"Schedule items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' }, 
          { text: "Systems", link: 'estimate-setup/systems', dataTest: 'systems-link' }
        ]);
  }

  unsubscribe() {
    this.translationSubscription.unsubscribe();
  }
}