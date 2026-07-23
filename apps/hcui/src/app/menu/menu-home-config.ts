import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from './menu-definition';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';
@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;

  constructor(
    private menuDefinition: MenuDefinition,
    private allEstimatesService: AllEstimatesMenuService
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const projectsLink = [this.menuDefinition.projects()];
    this.menuOptions$ = combineLatest([projectsLink, this.allEstimatesService.allEstimatesManagement$]).pipe(
      map(([projectOrEstimates, allEstimates]) => {
        const menuTopItems: Menu[] = [].concat(allEstimates, projectOrEstimates);

        const menuBottomItems: Menu[] = [].concat(
          this.menuDefinition.myContent(),
          this.menuDefinition.myDistributors(),
          this.menuDefinition.contacts(),
          this.menuDefinition.settings()
        );

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuBottomItems,
        };

        return menuOptions;
      })
    );
  }
}
