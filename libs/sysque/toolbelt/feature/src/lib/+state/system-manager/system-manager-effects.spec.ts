/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
import { SystemManagerEffects } from './system-manager-effects';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import {
  GetDisplayUnits,
  GetDisplayUnitsSuccess,
  GetVisibleInvisibleSystems,
  GetVisibleInvisibleSystemsSuccess,
} from './system-manager-actions';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { DisplayUnit } from '../../models/annotation-settings';

describe('SystemManagerEffects', () => {
  let actions$: Observable<any>;
  let effects: SystemManagerEffects;
  const backendService = <BackendService>{};
  backendService.getVisibleInvisibleSystems = jest.fn();
  backendService.getDisplayUnits = jest.fn(() => of(DisplayUnit.Imperial));

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SystemManagerEffects,
        provideMockActions(() => actions$),
        { provide: BackendService, use: backendService },
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(SystemManagerEffects);
  });

  it('should get get visible and invisible systems', () => {
    const unitType = 'imperial';
    const data: SystemInfo[] = [];
    actions$ = of(GetVisibleInvisibleSystems({ unitType }));
    const spy = jest.spyOn(backendService, 'getVisibleInvisibleSystems').mockReturnValue(of(data));
    effects.getVisibleInvisibleSystems$.subscribe((result) => {
      expect(result).toEqual(
        GetVisibleInvisibleSystemsSuccess({ visibleInvisibleSystems: result.visibleInvisibleSystems })
      );
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch GetDisplayUnitsSuccess action on successful GetDisplayUnits action', () => {
    actions$ = of(GetDisplayUnits());
    const spy = jest.spyOn(backendService, 'getDisplayUnits');
    effects.getDisplayUnits$.subscribe((res) => {
      expect(res).toEqual(GetDisplayUnitsSuccess({ response: DisplayUnit.Metric }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
