import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dManufacturersEffects } from './manufacturers.effects';
import { Vendorweb3dManufacturersFacade } from './manufacturers.facade';

describe('ManufacturersEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: Vendorweb3dManufacturersEffects;

  beforeEach(() => {
    const vendorweb3dManufacturersFacadeStub = {};
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dManufacturersEffects,
        { provide: Vendorweb3dManufacturersFacade, useFactory: () => vendorweb3dManufacturersFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dManufacturersEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dManufacturersEffects);
    expect(effects).toBeTruthy();
  });
});
