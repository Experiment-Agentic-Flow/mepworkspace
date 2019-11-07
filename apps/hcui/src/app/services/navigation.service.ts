import { Injectable } from "@angular/core";
import { DrawingsFacade } from "@hcworkspace/drawings";
import { Observable, combineLatest, Subscription } from "rxjs";
import { map, tap } from "rxjs/operators";
import { EstimatesFacade, LicenseFacade } from "@hcworkspace/persist";
import { TranslocoService } from "@ngneat/transloco";

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private translationSubscription: Subscription = Subscription.EMPTY;
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;

  constructor(private estimateFacade: EstimatesFacade, private drawingsFacade: DrawingsFacade, private licenseFacade: LicenseFacade, private translocoService: TranslocoService) {
    let menu;
    this.translationSubscription = this.translocoService.selectTranslateObject('menu').subscribe(result => menu = result);

    this.menuItems$ = combineLatest(estimateFacade.selectedEstimates$,drawingsFacade.allDrawings$, licenseFacade.featurePhysicalDrawings$).pipe(
      map(([estimate, drawings, physicalDrawingsFeature]) => {
        const showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;
        const drawingMenuItem = [{ text: menu.drawings, link: '/drawings', dataTest: 'drawings-link' }];
        const otherMenuItems = [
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
    }));
  }

  unsubscribe() {
    this.translationSubscription.unsubscribe();
  }
}
