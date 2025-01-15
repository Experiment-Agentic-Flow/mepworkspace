import { TestBed } from '@angular/core/testing';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsFacade } from './symbol-points.facade';
import { symbolPointsQuery } from './symbol-points.selectors';

describe('SymbolPointsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SymbolPointsFacade, provideMockStore()],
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
      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === symbolPointsQuery.getAllSymbolPoints) {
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
    it('should return company all selectedSymbolPoints$', () => {
      const symbolPoints = [{ id: '1' }];
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === symbolPointsQuery.getAllSelectedSymbolPoints) {
          return of(symbolPoints);
        }
        return EMPTY;
      });
      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.allSelectedSymbolPoints$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(symbolPoints);
    });
  });

  describe('selectedSymbolPointIds$', () => {
    it('should return company all selectedSymbolPointIds$', () => {
      const selectedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector === symbolPointsQuery.getAllSelectedSymbolPointIds) {
          return of(selectedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.allSelectedSymbolPointIds$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(selectedSymbolPointIds);
    });
  });

  describe('selectedCompanySymbolPointIds', () => {
    it('should return the selectedCompanySymbolPointIds', () => {
      const selectedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector == symbolPointsQuery.getSelectedCompanySymbolPointIds) {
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

  describe('selectedDefaultSymbolPointIds', () => {
    it('should return the selectedDefaultSymbolPointIds', () => {
      const selectedSymbolPointIds = ['1', '2'];
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'select').mockImplementation((selector: any) => {
        if (selector == symbolPointsQuery.getSelectedDefaultSymbolPointIds) {
          return of(selectedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.selectedDefaultSymbolPointIds$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(selectedSymbolPointIds);
    });
  });

  describe('toggleCompanySelectedSymbolPoint', () => {
    it('should dispatch the action saveCompanySelectedSymbolPointIds', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      const subject = TestBed.inject(SymbolPointsFacade);
      subject.toggleCompanySelectedSymbolPoint('test-symbol-point-id', true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SymbolPointsActions.toggleCompanySelectedSymbolPoint({
          symbolPointId: 'test-symbol-point-id',
          selected: true,
        })
      );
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
      jest.spyOn(mockStore, 'dispatch').mockImplementation();
      const action = SymbolPointsActions.createCustomCompanySymbolPoint({ name: 'test', svgSymbolContent: 'test' });
      const subject = TestBed.inject(SymbolPointsFacade);

      subject.createCompanySymbolPoint('test', 'test');

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('deleteCompanySymbolPoints', () => {
    it('should dispatch the action deleteCompanySymbolPoints', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();
      const action = SymbolPointsActions.deleteCompanySymbolPoints({ symbolPointIds: ['1', '2'] });
      const subject = TestBed.inject(SymbolPointsFacade);

      subject.deleteCompanySymbolPoints(['1', '2']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('updateSymbolPoint', () => {
    it('should dispatch the action updateCustomCompanySymbolPoint', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();
      const action = SymbolPointsActions.updateCustomCompanySymbolPoint({
        symbolPointUpdateRequest: { id: '1', name: 'test' },
      });
      const subject = TestBed.inject(SymbolPointsFacade);

      subject.updateSymbolPoint({ id: '1', name: 'test' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });
});
