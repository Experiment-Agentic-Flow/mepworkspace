import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UnitsResolver implements Resolve<boolean> {
  constructor(public unitRepository: UnitRepository) {}

  resolve(): Observable<boolean> {
    let unitsLoaded: Observable<boolean>;
    this.unitRepository.getUnits().subscribe((units) => {
      unitsLoaded = of(units.length > 0);
    });

    return unitsLoaded;
  }
}
