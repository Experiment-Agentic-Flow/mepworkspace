import { Injectable, OnDestroy } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable, of, Subject } from 'rxjs';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig implements OnDestroy {
  menuOptions$: Observable<MenuOptions>;
  private readonly unsubscribe$ = new Subject<void>();
  menuTopItems: Menu[] = [];
  menuBottomItems: Menu[] = [];

  constructor(
    private readonly menuDefinition: MenuDefinition,
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    this.menuTopItems.push(this.menuDefinition.projects());
    const menuOptions: MenuOptions = {
      menuTop: this.menuTopItems,
      menuBottom: this.menuBottomItems,
    };
    this.menuOptions$ = of(menuOptions);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
