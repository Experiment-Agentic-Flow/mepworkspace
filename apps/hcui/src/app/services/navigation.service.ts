import { Injectable } from "@angular/core";
import { DrawingsFacade } from "@hcworkspace/drawings";
import { Observable, combineLatest, of } from "rxjs";
import { map } from "rxjs/operators";
import { EstimatesFacade, LicenseFacade } from "@hcworkspace/persist";
import { TranslocoService } from "@ngneat/transloco";

@Injectable({ providedIn: 'root' })
export class NavigationService {
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  menuEstimateSetupItems$: Observable<{ text: string, link: string, dataTest: string }[]>;

  constructor(estimateFacade: EstimatesFacade, drawingsFacade: DrawingsFacade, licenseFacade: LicenseFacade, translocoService: TranslocoService) {

    this.menuItems$ = combineLatest(translocoService.selectTranslateObject('menu'), estimateFacade.selectedEstimates$, drawingsFacade.allDrawings$,
      licenseFacade.featurePhysicalDrawings$, licenseFacade.featureScheduleItems$, estimateFacade.estimateSetupUrlForEstimate$).pipe(
        map(([menu, estimate, drawings, physicalDrawingsFeature, scheduleItemsFeature, estimateSetupUrlForEstimate]) => {

          if (physicalDrawingsFeature && estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) {
            this.menuEstimateSetupItems$ = of([
              { text: "Schedule items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' },
              { text: "Systems", link: 'estimate-setup/systems', dataTest: 'systems-link' }
            ]);
          }
          else {
            this.menuEstimateSetupItems$ = of([
              { text: "Drawings", link: 'estimate-setup/drawings', dataTest: 'drawings-link' },
              { text: "Schedule items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' },
              { text: "Systems", link: 'estimate-setup/systems', dataTest: 'systems-link' }
            ]);
          }

          if (!scheduleItemsFeature) {
            // User does NOT have TruEst_Schedule_Items feature flag
            const showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;

            const otherMenuItems = [
              { text: menu.systems, link: '/systems', dataTest: 'systems-link' },
              { text: menu.takeoff, link: showTicksheet ? '/ticksheet' : '/takeoff', dataTest: 'takeoff-link' },
              { text: menu.summary, link: '/summary', dataTest: 'summary-link' },
              { text: menu.closeout, link: '/closeout', dataTest: 'closeout-link' }
            ]

            if (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0 && physicalDrawingsFeature === true) {
              return otherMenuItems;
            }
            else {
              const drawingMenuItem = [{ text: menu.drawings, link: '/drawings', dataTest: 'drawings-link' }];
              return drawingMenuItem.concat(otherMenuItems);
            }
          }
          else {
            // User has TruEst_Schedule_Items feature flag
            const showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;

            const otherMenuItems = [
              { text: menu.estimateSetup, link: estimateSetupUrlForEstimate, dataTest: 'estimate-setup-link' },
              { text: menu.takeoff, link: showTicksheet ? '/ticksheet' : '/takeoff', dataTest: 'takeoff-link' },
              { text: menu.summary, link: '/summary', dataTest: 'summary-link' },
              { text: menu.closeout, link: '/closeout', dataTest: 'closeout-link' }
            ]

            return otherMenuItems;
          }
        }));
  }
}