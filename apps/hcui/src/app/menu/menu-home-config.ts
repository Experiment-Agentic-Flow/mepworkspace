import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;

  constructor(private menuDefinition: MenuDefinition, private myDistributorsMenuService: MyDistributorsMenuService) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const projectsLink = [this.menuDefinition.projects()];
    this.menuOptions$ = combineLatest([projectsLink, this.myDistributorsMenuService.distributorManagement$]).pipe(
      map(([projectOrEstimates, distributorManagement]) => {
        const menuTopItems: Menu[] = [].concat(projectOrEstimates);

        const menuButtomItems: Menu[] = [].concat(
          this.menuDefinition.myContent(),
          distributorManagement,
          this.menuDefinition.contacts()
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
