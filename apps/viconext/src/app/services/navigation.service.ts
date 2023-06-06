import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  menuItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  hideSystems$: Observable<boolean>;

  constructor(
    private estimateFacade: HcuiEstimatesFacade,
    private translocoService: TranslocoService,
    private drawingsFacade: DrawingsFacade
  ) {
    this.hideSystems$ = of(true);
   // this.buildMainMenu();
  }
  
  buildMainMenu() {
    const menuText$ = this.translocoService.selectTranslateObject('menu');

    const takeOffLink$ = combineLatest([menuText$, this.estimateFacade.selectedEstimate$, this.drawingsFacade.allDrawings$]).pipe(
      map(([menuText, estimate, drawings]) => {
        if (estimate && drawings.filter(x => x.isDigitalDrawing).length > 0){
          return [{ text: menuText.takeoff, link: '/takeoff', dataTest: 'takeoff-link' }];
        }
        return [];
      })
    );  
    this.menuItems$ = takeOffLink$;
  }
}
