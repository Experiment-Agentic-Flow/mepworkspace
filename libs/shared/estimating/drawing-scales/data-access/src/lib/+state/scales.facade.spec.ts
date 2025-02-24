import { TestBed } from '@angular/core/testing';
import { ScalesFacade } from './scales.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { scalesQuery } from './scales.selectors';
import * as ScalesActions from './scales.actions';

describe('ScalesFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ScalesFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ScalesFacade);
    expect(subject).toBeTruthy();
  });

  describe('scales$', () => {
    it('should return the scales data', () => {
      const scales = {
        id: 132557,
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: 'Meters',
        category: 'Metric',
      };
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'select').mockImplementation((selector) => {
        if (selector === (scalesQuery.getScales as any)) {
          return of(scales);
        }
        return EMPTY;
      });
      const subject = TestBed.inject(ScalesFacade);
      const emits = [];
      subject.scales$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(scales);
    });
  });

  describe('loadScales', () => {
    it('should dispatch an action to load the scales ', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ScalesFacade);
      subject.loadScales();
      expect(dispatchSpy.mock.calls[0][0]).toEqual(ScalesActions.loadScales());
    });
  });

  describe('createScale', () => {
    it('saveSelectedSymbolPointIds should dispatch the action LoadUpdatedSymbolPointIds', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation(() => {});
      const mockScale = <any>{ name: 'first' };
      const action = ScalesActions.createScale({ payload: mockScale });
      const subject = TestBed.inject(ScalesFacade);
      subject.createScale(mockScale);
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('openCreateScaleDialog', () => {
    it('should dispatch the action openCreateScaleDialog', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation(() => {});
      const action = ScalesActions.openCreateScaleDialog();
      const subject = TestBed.inject(ScalesFacade);
      subject.openCreateScaleDialog();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('cancelScaleDialog', () => {
    it('should dispatch the action cancelCreateScaleDialog', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation(() => {});
      const action = ScalesActions.cancelCreateScaleDialog();
      const subject = TestBed.inject(ScalesFacade);
      subject.cancelScaleDialog();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('setSelectedScale', () => {
    it('should dispatch the action setSelectedScale', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation(() => {});
      const subject = TestBed.inject(ScalesFacade);
      subject.setSelectedScale('test-id');
      const action = ScalesActions.setSelectedScale({ scaleId: 'test-id' });
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('clearSelectedScale', () => {
    it('should dispatch the action clearSelectedScale', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation(() => {});
      const subject = TestBed.inject(ScalesFacade);
      subject.clearSelectedScale();
      const action = ScalesActions.clearSelectedScale();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('deleteScale', () => {
    it('should dispatch the action deleteScale', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation(() => {});
      const subject = TestBed.inject(ScalesFacade);
      subject.deleteScale();
      const action = ScalesActions.deleteScale();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });
});
