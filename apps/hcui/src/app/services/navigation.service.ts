import { Injectable } from "@angular/core";
import { DrawingsFacade } from "@hcworkspace/drawings";
import { Observable, combineLatest } from "rxjs";
import { map, tap } from "rxjs/operators";
import { EstimatesFacade, LicenseFacade } from "@hcworkspace/persist";

@Injectable({ providedIn: 'root' })
export class NavigationService {
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;

  constructor(private estimateFacade: EstimatesFacade, private drawingsFacade: DrawingsFacade, private licenseFacade: LicenseFacade) {

    this.menuItems$ = combineLatest(estimateFacade.selectedEstimates$,drawingsFacade.allDrawings$, licenseFacade.featurePhysicalDrawings$).pipe(
      map(([estimate, drawings, physicalDrawingsFeature]) => {
        const showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;
        const drawingMenuItem = [{ text: 'Drawings', link: '/drawings', dataTest: 'drawings-link' }];
        const otherMenuItems = [
          { text: 'Systems', link: '/picklist', dataTest: 'systems-link' },
          { text: 'Takeoff', link: showTicksheet ? '/ticksheet' : '/takeoff', dataTest: 'takeoff-link' },
          { text: 'Summary', link: '/summary', dataTest: 'summary-link' },
          { text: 'Closeout', link: '/closeout', dataTest: 'closeout-link' }
        ]

        if (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0 && physicalDrawingsFeature === true) {
          return otherMenuItems;
        }
        else {
          return drawingMenuItem.concat(otherMenuItems);
        }     
    }));
  }
} 