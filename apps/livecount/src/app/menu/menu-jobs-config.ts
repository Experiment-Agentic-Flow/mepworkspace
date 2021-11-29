import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuJobsConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(
    private menuDefinition: MenuDefinition,
    private estimateFacade: EstimatesFacade
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const drawingsLink$ = combineLatest([
      this.estimateFacade.selectedEstimate$,
    ]).pipe(
      map(([estimate]) => {
        const entry = [];
        const isEstimateNoPhysicalDrawings = estimate && estimate.physicalDrawings && estimate.physicalDrawings.length === 0;
        if (isEstimateNoPhysicalDrawings || estimate?.version === 2) {
          entry.push(this.menuDefinition.drawings());
        }
        return entry;
      })
    );

    this.menuOptions$ = combineLatest([
      drawingsLink$,
    ]).pipe(
      map(([drawings]) => {
        const menuTopItems: Menu[] = [].concat(
          this.menuDefinition.jobs(),
          this.menuDefinition.separator(),
          drawings,
          this.menuDefinition.graphicalTakeoff(),
        );
        const menuButtomItems: Menu[] = [].concat(
          this.menuDefinition.settings()
        );

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuButtomItems,
        };
        return menuOptions;
      })
    );
  }
}
