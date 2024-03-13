import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsFacade } from './symbol-points.facade';
import { symbolPointsQuery } from './symbol-points.selectors';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';

describe('SymbolPointsFacade', () => {
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      enableCustomSymbolPointsFeature$: of(false),
    });

    TestBed.configureTestingModule({
      providers: [SymbolPointsFacade, provideMockStore(), { provide: StateService, useValue: stateService }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SymbolPointsFacade);
    expect(subject).toBeTruthy();
  });

  describe('allSymbolPoints$', () => {
    it('should return the allSymbolPoints$', () => {
      const symbolPoints = [{ id: '1' }];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === symbolPointsQuery.getSymbolPoints) {
          return of(symbolPoints);
        }
        return EMPTY;
      });
      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.allSymbolPoints$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(symbolPoints);
    });
  });

  describe('selectedSymbolPoints$', () => {
    it('should return the selectedSymbolPoints$', () => {
      const symbolPoints = [<any>{ id: '1' }];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === symbolPointsQuery.getSelectedSymbolPoints) {
          return of(symbolPoints);
        }
        return EMPTY;
      });
      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.selectedSymbolPoints$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(symbolPoints);
    });

    it('should return company all selectedSymbolPoints$$', () => {
      const stateService = TestBed.inject(StateService);
      stateService.enableCustomSymbolPointsFeature$ = of(true);

      const symbolPoints = [{ id: '1' }];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === symbolPointsQuery.getCompanyAllSelectedSymbolPoints) {
          return of(symbolPoints);
        }
        return EMPTY;
      });
      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.selectedSymbolPoints$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(symbolPoints);
    });
  });

  it('loadSymbolPointIDs() should dispatch the action loadSymbolPointIDs to load symbol points', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = SymbolPointsActions.loadSymbolPoints();
    const subject = TestBed.inject(SymbolPointsFacade);
    subject.loadSymbolPoints();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('loadSelectedSymbolPointIds() should dispatch the action loadSelectedSymbolPointIds to load selected symbol points', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = SymbolPointsActions.loadSelectedSymbolPointIds();
    const subject = TestBed.inject(SymbolPointsFacade);
    subject.loadSelectedSymbolPointIds();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  describe('selectedSymbolPointIds$', () => {
    it('should return the selectedSymbolPointIds$', () => {
      const selectedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector == symbolPointsQuery.getSelectedSymbolPointIds) {
          return of(selectedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.selectedSymbolPointIds$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(selectedSymbolPointIds);
    });

    it('should return company all selectedSymbolPointIds$$', () => {
      const stateService = TestBed.inject(StateService);
      stateService.enableCustomSymbolPointsFeature$ = of(true);

      const selectedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector == symbolPointsQuery.getCompanyAllSelectedSymbolPointIds) {
          return of(selectedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.selectedSymbolPointIds$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(selectedSymbolPointIds);
    });
  });

  describe('updatedSymbolPointIds$', () => {
    it('should return the updatedSymbolPointIds$', () => {
      const updatedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector == symbolPointsQuery.updatedSymbolPointIds) {
          return of(updatedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.updatedSymbolPointIds$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(updatedSymbolPointIds);
    });
  });

  it('loadSelectedSymbolPointIds should dispatch the action LoadSelectedSymbolPointIds', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = SymbolPointsActions.loadSelectedSymbolPointIds();
    const subject = TestBed.inject(SymbolPointsFacade);
    subject.loadSelectedSymbolPointIds();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('saveSelectedSymbolPointIds should dispatch the action LoadUpdatedSymbolPointIds', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const selectedSymbolIDs = ['1', '2'];
    const action = SymbolPointsActions.loadUpdatedSymbolPointIds({ payload: selectedSymbolIDs });
    const subject = TestBed.inject(SymbolPointsFacade);
    subject.saveSelectedSymbolPointIds(selectedSymbolIDs);
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  describe('companySelectedSymbolPointIds$', () => {
    it('should return the companySelectedSymbolPointIds$', () => {
      const selectedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector == symbolPointsQuery.getCompanySelectedSymbolPointIds) {
          return of(selectedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.selectedCompanySymbolPointIds$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(selectedSymbolPointIds);
    });
  });

  describe('selectedCompanyDefaultSymbolPointIds$', () => {
    it('should return the selectedCompanyDefaultSymbolPointIds$', () => {
      const selectedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector == symbolPointsQuery.getCompanySelectedDefaultSymbolPointIds) {
          return of(selectedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.selectedCompanyDefaultSymbolPointIds$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(selectedSymbolPointIds);
    });
  });

  describe('loadCompanySelectedSymbolPointIds', () => {
    it('should dispatch the action loadCompanySelectedSymbolPointIds', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const action = SymbolPointsActions.loadCompanySelectedSymbolPointIds();
      const subject = TestBed.inject(SymbolPointsFacade);
      subject.loadCompanySelectedSymbolPointIds();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('saveCompanySelectedSymbolPointIds', () => {
    it('should dispatch the action saveCompanySelectedSymbolPointIds', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const selectedSymbolIDs = ['1', '2'];
      const action = SymbolPointsActions.saveCompanySelectedSymbolPointIds({
        chosenSymbolPointIds: selectedSymbolIDs,
        areDefaultSymbolPointIds: false,
      });
      const subject = TestBed.inject(SymbolPointsFacade);
      subject.saveCompanySelectedSymbolPointIds(selectedSymbolIDs, false);
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('symbolPoint activeContext', () => {
    it('shout set the initial value to none', () => {
      const subject = TestBed.inject(SymbolPointsFacade);

      expect(subject.activeContext()).toEqual({ type: SymbolPointContextType.none });
    });
  });

  describe('createCompanySymbolPoint', () => {
    it('should dispatch the action createCustomCompanySymbolPoint', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const action = SymbolPointsActions.createCustomCompanySymbolPoint({ name: 'test', svgSymbolContent: 'test' });
      const subject = TestBed.inject(SymbolPointsFacade);

      subject.createCompanySymbolPoint('test', 'test');

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });
});
