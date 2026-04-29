import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { SplitWindowTakeoffFacade } from './split-window-takeoff.facade';
import { SplitWindowTakeoffSelectors } from './split-window-takeoff.selector';

describe('SplitWindowTakeoffFacade', () => {
  let facade: SplitWindowTakeoffFacade;
  let store: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SplitWindowTakeoffFacade, provideMockStore({})],
    });

    store = TestBed.inject(Store) as MockStore;
  });

  it('should be created', () => {
    facade = TestBed.inject(SplitWindowTakeoffFacade);

    expect(facade).toBeTruthy();
  });

  it('should select isScaleChangeInProgress$ from selector', () => {
    jest.spyOn(store, 'select').mockImplementation((selector: any) => {
      if (selector === SplitWindowTakeoffSelectors.selectScaleChangeInProgress) {
        return of(true);
      }

      return EMPTY;
    });

    facade = TestBed.inject(SplitWindowTakeoffFacade);
    const emits: boolean[] = [];

    facade.isScaleChangeInProgress$.subscribe((value) => emits.push(value));

    expect(emits[0]).toBe(true);
  });

  it('should keep isScaleChangeInProgress signal in sync with selector stream', () => {
    const scaleChangeInProgress$ = new BehaviorSubject<boolean>(false);

    jest.spyOn(store, 'select').mockImplementation((selector: any) => {
      if (selector === SplitWindowTakeoffSelectors.selectScaleChangeInProgress) {
        return scaleChangeInProgress$.asObservable();
      }

      return EMPTY;
    });

    facade = TestBed.inject(SplitWindowTakeoffFacade);

    expect(facade.isScaleChangeInProgress()).toBe(false);

    scaleChangeInProgress$.next(true);

    expect(facade.isScaleChangeInProgress()).toBe(true);
  });
});
