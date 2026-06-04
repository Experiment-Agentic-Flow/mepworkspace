import { Injectable } from '@angular/core';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable, of } from 'rxjs';
import { MenuDefinition } from './menu-definition';

@Injectable({ providedIn: 'root' })
export class MenuSharedConfig {
  menuOptions$: Observable<MenuOptions>;

  constructor(private menuDefinition: MenuDefinition) {
    this.menuOptions$ = of({
      menuTop: [
        this.menuDefinition.costLibrary(),
        this.menuDefinition.estimates(),
        this.menuDefinition.projects(),
      ],
      menuBottom: [
        this.menuDefinition.settings(),
      ],
    });
  }
}
