import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MenuDefinition } from './menu-definition';

@Injectable({ providedIn: 'root' })
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;

  constructor(
    private menuDefinition: MenuDefinition,
    private estimatesFacade: EstimatesFacade,
  ) {
    this.menuOptions$ = this.estimatesFacade.selectedEstimateId$.pipe(
      map((estimateId) => this.buildMenuOptions(estimateId))
    );
  }

  private buildMenuOptions(estimateId: string | undefined): MenuOptions {
    const menuTopItems: Menu[] = [
      this.menuDefinition.costLibrary(),
      this.menuDefinition.estimates(),
    ];

    // Dynamically insert Drawings menu when an estimate is open
    if (estimateId) {
      menuTopItems.push(this.menuDefinition.drawings());
    }

    menuTopItems.push(this.menuDefinition.projects());

    return {
      menuTop: menuTopItems,
      menuBottom: [],
    };
  }
}
