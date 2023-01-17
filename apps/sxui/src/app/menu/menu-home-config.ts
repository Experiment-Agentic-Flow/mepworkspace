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
  menuTopItems: Menu[] = [];

  constructor(private menuDefinition: MenuDefinition, private stateService: StateService) {
    this.getMenuItems();
    this.stateService.isDistributorPortalEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((enabled) => {
      if (enabled) {
        this.menuTopItems.push(this.menuDefinition.contractorManagement());
      }
    });
  }

  private getMenuItems() {
    this.menuTopItems.push(this.menuDefinition.projects());
    this.menuTopItems.push(this.menuDefinition.myOrders());

    const menuBottomItems: Menu[] = [];
    menuBottomItems.push(this.menuDefinition.myDistributors());

    const menuOptions: MenuOptions = {
      menuTop: this.menuTopItems,
      menuBottom: menuBottomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
