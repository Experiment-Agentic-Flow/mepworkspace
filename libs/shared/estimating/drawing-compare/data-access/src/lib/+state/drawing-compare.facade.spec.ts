import { StoreModule } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import * as DrawingCompareSelectors from './drawing-compare.selectors';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { DrawingCompareFacade } from './drawing-compare.facade';

describe('DrawingCompareFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DrawingCompareFacade);
    expect(subject).toBeTruthy();
  });

  describe('showDrawingCompareSidePanel$', () => {
    it('should provide the drawing compare panel state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getShowDrawingComparePanel, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      let toggleResult;
      subject.showDrawingCompareSidePanel$.subscribe((value) => (toggleResult = value));

      expect(toggleResult).toEqual(true);
    });
  });

  describe('showNewVersionOverlay$', () => {
    it('should provide the new version overlay toggle state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getShowNewVersionOverlay, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      let toggleResult;
      subject.showNewVersionOverlay$.subscribe((value) => (toggleResult = value));

      expect(toggleResult).toEqual(true);
    });
  });

  describe('showNewVersionToast$', () => {
    it('should provide the new version toast state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getShowNewVersionToast, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      let toggleResult;
      subject.showNewVersionToast$.subscribe((value) => (toggleResult = value));

      expect(toggleResult).toEqual(true);
    });
  });

  describe('toggleDrawingCompareSidePanel', () => {
    it('should dispatch a toggle drawing compare side panel action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.toggleDrawingCompareSidePanel(true);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.toggleDrawingCompareSidePanel({ value: true }));
    });
  });

  describe('toggleNewVersionOverlay', () => {
    it('should dispatch a toggle new version overlay action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.toggleNewVersionOverlay(true);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.toggleNewVersionOverlay({ value: true }));
    });
  });

  describe('toggleNewVersionToast', () => {
    it('should dispatch a toggle new version toast action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.toggleNewVersionToast(true);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.toggleNewVersionToast({ value: true }));
    });
  });

  describe('setDrawingCompareMode', () => {
    it('should dispatch set drawing compare mode action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.setDrawingCompareMode(true);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.setDrawingCompareMode({ isActive: true }));
    });
  });
});
