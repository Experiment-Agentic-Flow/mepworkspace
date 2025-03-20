import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dManufacturersEffects } from './manufacturers.effects';
import { Vendorweb3dManufacturersFacade } from './manufacturers.facade';
import { ManufacturersService } from '../services/manufacturers.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { manufacturersMockData } from '@hcworkspace/vendorweb3d/manufacturers/model';
import * as ManufacturersActions from './manufacturers.actions';
import { Store } from '@ngrx/store';

describe('ManufacturersEffects', () => {
  let actions$: ReplaySubject<{ pageNum: number; pageSize: number; apiVer: string }>;
  let effects: Vendorweb3dManufacturersEffects;
  let manufacturersService: ManufacturersService;

  beforeEach(() => {
    const vendorweb3dManufacturersFacadeStub = {};
    actions$ = new ReplaySubject(1);

    const manufacturersServiceStub: Partial<ManufacturersService> = {
      getManufacturers: jest.fn().mockReturnValue(
        of([
          { id: '1', name: 'Manufacturer A' },
          { id: '2', name: 'Manufacturer B' },
        ])
      ),
    };

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dManufacturersEffects,
        { provide: Vendorweb3dManufacturersFacade, useFactory: () => vendorweb3dManufacturersFacadeStub },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: ManufacturersService, useFactory: () => manufacturersServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dManufacturersEffects);
    manufacturersService = TestBed.inject(ManufacturersService);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dManufacturersEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch manufecturersEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: ManufacturersActions.manufecturersEffectsInit.type });
    });
  });

  describe('loadManufacturers$', () => {
    it('should load manufacturers and dispatch "loadManufacturersSuccess"', () => {
      jest.spyOn(manufacturersService, 'getManufacturers').mockReturnValue(of(manufacturersMockData));

      let result = null;
      const props = {
        pageNum: 1,
        pageSize: 10,
        apiVer: '1.0',
      };

      effects.loadManufacturers$.subscribe((action) => (result = action));

      actions$.next(ManufacturersActions.loadManufacturers(props));

      expect(manufacturersService.getManufacturers).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ManufacturersActions.loadManufacturersSuccess({
          manufacturersData: manufacturersMockData,
        })
      );
    });

    it('should dispatch loadManufacturersFailure action when error is thrown', () => {
      let result = null;
      const error = new Error('error');
      const props = {
        pageNum: 1,
        pageSize: 10,
        apiVer: '1.0',
      };

      jest.spyOn(manufacturersService, 'getManufacturers').mockReturnValue(throwError(() => error));

      effects.loadManufacturers$.subscribe((action) => (result = action));

      actions$.next(ManufacturersActions.loadManufacturers(props));

      expect(manufacturersService.getManufacturers).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ManufacturersActions.loadManufacturersFailure({ errorMessage: error }));
    });
  });
});
