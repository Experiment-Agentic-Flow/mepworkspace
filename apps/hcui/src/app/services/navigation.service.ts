import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class NavigationService {
  menuItems$: Observable<{ text: string; link: string; dataTest: string }[]>;

  constructor(
    private estimateFacade: EstimatesFacade,
    private translocoService: TranslocoService
  ) {
    this.buildMainMenu();
  }

  buildMainMenu() {
    const menuText$ = this.translocoService.selectTranslateObject('menu');

    const drawingsLink$ = combineLatest([menuText$, this.estimateFacade.selectedEstimate$]).pipe(
      map(([menuText, estimate]) => {
        const entry = [];
        const isEstimateNoPhysicalDrawings =
          estimate && estimate.physicalDrawings && estimate.physicalDrawings.length === 0;
        if (isEstimateNoPhysicalDrawings || estimate?.version === 2) {
          entry.push({ text: menuText.drawings, link: '/drawings', dataTest: 'drawings-link' });
        }
        return entry;
      })
    );
    const takeOffLink$ = menuText$.pipe(
      map((menuText) => {
        return [{ text: menuText.takeoff, link: '/takeoff', dataTest: 'takeoff-link' }];
      })
    );
    const summaryLink$ = menuText$.pipe(
      map((menuText) => [{ text: menuText.summary, link: '/summary', dataTest: 'summary-link' }])
    );
    const closeOutLink$ = menuText$.pipe(
      map((menuText) => [{ text: menuText.closeout, link: '/closeout', dataTest: 'closeout-link' }])
    );

    this.menuItems$ = combineLatest([drawingsLink$, takeOffLink$, summaryLink$, closeOutLink$]).pipe(
      map(([drawings, takeoff, summary, closeout]) => {
        return [].concat(drawings, takeoff, summary, closeout);
      })
    );
  }
}
