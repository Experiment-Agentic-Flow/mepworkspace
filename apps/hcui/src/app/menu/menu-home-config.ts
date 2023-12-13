import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';
@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;

  constructor(
    private menuDefinition: MenuDefinition,
    private myDistributorsMenuService: MyDistributorsMenuService,
    private myContentMenuService: MyContentMenuService,
    private allEstimatesService: AllEstimatesMenuService
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const projectsLink = [this.menuDefinition.projects()];
    this.menuOptions$ = combineLatest([
      projectsLink,
      this.allEstimatesService.allEstimatesManagement$,
      this.myDistributorsMenuService.distributorManagement$,
      this.myContentMenuService.myContentManagement$,
    ]).pipe(
      map(([projectOrEstimates, allEstimates, distributorManagement, myContentManagement]) => {
        const menuTopItems: Menu[] = [].concat(allEstimates, projectOrEstimates);

        const menuBottomItems: Menu[] = [].concat(
          myContentManagement,
          distributorManagement,
          this.menuDefinition.contacts()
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
