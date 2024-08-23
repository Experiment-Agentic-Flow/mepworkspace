import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dSearchEffects } from './search.effects';
import { Vendorweb3dSearchFacade } from './search.facade';

describe('SearchEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: Vendorweb3dSearchEffects;

  beforeEach(() => {
    const vendorweb3dSearchFacadeStub = {};
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dSearchEffects,
        { provide: Vendorweb3dSearchFacade, useFactory: () => vendorweb3dSearchFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dSearchEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dSearchEffects);
    expect(effects).toBeTruthy();
  });
});
