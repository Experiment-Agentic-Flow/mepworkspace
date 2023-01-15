import { Injectable, OnDestroy } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { StateService } from '@hcworkspace/sxui/manage-contractors/feature';
import { Observable, of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig implements OnDestroy {
  menuOptions$: Observable<MenuOptions>;
  private readonly unsubscribe$ = new Subject<void>();
  isDistributorPortalEnabled: boolean;

  constructor(
    private menuDefinition: MenuDefinition,
    private stateService: StateService) {
    this.stateService.isDistributorPortalEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((enabled) => {
        this.isDistributorPortalEnabled = enabled;
        this.getMenuItems();
    });
  }

  private getMenuItems() {
    const menuTopItems: Menu[] = [];
    menuTopItems.push(this.menuDefinition.projects());
    menuTopItems.push(this.menuDefinition.myOrders());

    if(this.isDistributorPortalEnabled) {
      menuTopItems.push(this.menuDefinition.contractorManagement());
    }

    const menuBottomItems: Menu[] = [];
    menuBottomItems.push(this.menuDefinition.myDistributors());

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuBottomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
