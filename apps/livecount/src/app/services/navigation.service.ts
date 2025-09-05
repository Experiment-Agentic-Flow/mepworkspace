import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  menuItems$: Observable<{ text: string; link: string; dataTest: string }[]>;

  constructor(
    private estimateFacade: EstimatesFacade,
    private translocoService: TranslocoService,
    private drawingsFacade: DrawingsFacade
  ) {
    this.buildMainMenu();
  }

  buildMainMenu() {
    const menuText$ = this.translocoService.selectTranslateObject('menu');

    const takeOffLink$ = combineLatest([
      menuText$,
      this.estimateFacade.selectedEstimate$,
      this.drawingsFacade.allActiveDrawings$,
    ]).pipe(
      map(([menuText, selectedEstimate, drawings]) => {
        if (selectedEstimate && drawings.filter((x) => x.isDigitalDrawing).length > 0) {
          return [{ text: menuText.takeoff, link: '/takeoff', dataTest: 'takeoff-link' }];
        }
        return [];
      })
    );
    this.menuItems$ = takeOffLink$;
  }
}
