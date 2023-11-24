import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class AllEstimatesMenuService {
  allEstimatesManagment$: Observable<Menu[]>;

  constructor(private menuDefinition: MenuDefinition, private licenseFacade: LicenseFacade) {
    this.allEstimatesManagment$ = combineLatest([this.licenseFacade.featureDevEstimatesLandingPage$]).pipe(
      map(([featureDevEstimatesLandingPage]) => {
        return featureDevEstimatesLandingPage ? [this.menuDefinition.allEstimates()] : [];
      })
    );
  }
}
