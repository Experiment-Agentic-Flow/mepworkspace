import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuOptions } from './menu-options';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(private menuDefinition: MenuDefinition, private licenseFacade: LicenseFacade) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const projectsOrEstimatesLink$ = this.licenseFacade.featureProjects$.pipe(
      map((featureProjects) => {
        return featureProjects ? [this.menuDefinition.projects()] : [this.menuDefinition.estimates()];
      })
    );

    const distributorManagement$ = this.licenseFacade.featureDistributorManagement$.pipe(
      map((featureDistributorManagement) => {
        return featureDistributorManagement ? [this.menuDefinition.myDistributors()] : [];
      })
    );

    this.menuOptions$ = combineLatest([projectsOrEstimatesLink$, distributorManagement$]).pipe(
      map(([projectOrEstimates, distributorManagement]) => {
        console.log('top');
        const menuTopItems: Menu[] = [].concat(projectOrEstimates);

        const menuButtomItems: Menu[] = [].concat(
          this.menuDefinition.myContent(),
          distributorManagement,
          this.menuDefinition.contacts(),
        );

        const menuOptions = new MenuOptions();
        menuOptions.menuTop = menuTopItems;
        menuOptions.menuBottom = menuButtomItems;

        console.dir(menuOptions);

        return menuOptions;
      })
    );
  }
}
