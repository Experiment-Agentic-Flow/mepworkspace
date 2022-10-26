import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { HideSystemsService } from './hide-systems.service';

@Injectable({ providedIn: 'root' })
export class NavigationService {
  menuItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  hideSystems$: Observable<boolean>;

  constructor(
    private estimateFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private translocoService: TranslocoService,
    private hideSystemsService: HideSystemsService
  ) {
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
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
    const systemsLink$ = combineLatest([menuText$, this.hideSystems$]).pipe(
      map(([menuText, hideSystems]) => {
        return hideSystems ? [] : [{ text: menuText.systems, link: '/systems', dataTest: 'systems-link' }];
      })
    );
    const takeOffLink$ = combineLatest([
      menuText$,
      this.estimateFacade.selectedEstimate$,
      this.drawingsFacade.allDrawings$,
    ]).pipe(
      map(([menuText, estimate, drawings]) => {
        const showTicksheet =
          (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) ||
          drawings.filter((x) => x.isDigitalDrawing).length === 0;
        return [{ text: menuText.takeoff, link: showTicksheet ? '/ticksheet' : '/takeoff', dataTest: 'takeoff-link' }];
      })
    );
    const summaryLink$ = menuText$.pipe(
      map((menuText) => [{ text: menuText.summary, link: '/summary', dataTest: 'summary-link' }])
    );
    const closeOutLink$ = menuText$.pipe(
      map((menuText) => [{ text: menuText.closeout, link: '/closeout', dataTest: 'closeout-link' }])
    );

    this.menuItems$ = combineLatest([drawingsLink$, systemsLink$, takeOffLink$, summaryLink$, closeOutLink$]).pipe(
      map(([drawings, systems, takeoff, summary, closeout]) => {
        return [].concat(drawings, systems, takeoff, summary, closeout);
      })
    );
  }
}
