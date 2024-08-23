import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dHomePageEffects } from './homepage.effects';
import { Vendorweb3dHomePageFacade } from './homepage.facade';

describe('HomePageEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: Vendorweb3dHomePageEffects;

  beforeEach(() => {
    const vendorweb3dHomePageFacadeStub = {};
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dHomePageEffects,
        { provide: Vendorweb3dHomePageFacade, useFactory: () => vendorweb3dHomePageFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dHomePageEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dHomePageEffects);
    expect(effects).toBeTruthy();
  });
});
