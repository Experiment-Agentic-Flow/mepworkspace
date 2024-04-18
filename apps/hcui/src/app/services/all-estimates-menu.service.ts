import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';

@Injectable({ providedIn: 'root' })
export class AllEstimatesMenuService {
  allEstimatesManagement$: Observable<Menu[]>;

  constructor(private menuDefinition: MenuDefinition) {
    this.allEstimatesManagement$ = of([this.menuDefinition.allEstimates()]);
  }
}
