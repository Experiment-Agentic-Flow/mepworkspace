import { StoreModule } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import * as DrawingCompareSelectors from './drawing-compare.selectors';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { DrawingCompareFacade } from './drawing-compare.facade';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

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

  describe('showNewVersionToast', () => {
    it('should provide the new version toast state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getShowNewVersionToast, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      expect(subject.showNewVersionToast()).toEqual(true);
    });
  });

  describe('drawingCompareMode$', () => {
    it('should provide the drawingCompareMode', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getDrawingCompareMode, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      let toggleResult;
      subject.drawingCompareMode$.subscribe((value) => (toggleResult = value));

      expect(toggleResult).toEqual(true);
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

  describe('drawingCompareActivated', () => {
    it('should dispatch drawing compare activated action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: {id: 'drawing1'} as Drawing,
        revisedDrawing: {id: 'drawing2'} as Drawing,
        realignMode: true
      }

      subject.drawingCompareActivated(drawingCompareConfig);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.drawingCompareActivated({ drawingCompareConfig: drawingCompareConfig }));
    });
  });

  describe('drawingCompareDeactivated', () => {
    it('should dispatch drawing compare deactivated action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.drawingCompareDeactivated();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.drawingCompareDeactivated());
    });
  });

  describe('realignDrawingActivated', () => {
    it('should dispatch drawing compare realign drawing activated action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const realignDrawingOverlay = {id: 'overlay1'} as DrawingOverlay

      subject.realignDrawingActivated(realignDrawingOverlay);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.realignDrawingActivated({ realignDrawingOverlay: realignDrawingOverlay }));
    });
  });

  describe('realignDrawingDeactivated', () => {
    it('should dispatch drawing compare realign drawing deactivated action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.realignDrawingDeactivated();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.realignDrawingDeactivated());
    });
  });

  describe('closeContext', () => {
    it('should dispatch drawing compare close context action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.closeContext();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.closeContext());
    });
  });

  describe('manualAlignStep1', () => {
    it('should dispatch drawing compare manual align step 1 action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.manualAlignStep1();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.manualAlignStep1());
    });
  });

  describe('manualAlignStep2', () => {
    it('should dispatch drawing compare manual align step 2 action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.manualAlignStep2();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.manualAlignStep2());
    });
  });

  describe('startManualAlignment', () => {
    it('should dispatch drawing compare start manual align action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.startManualAlignment();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.startManualAlignment());
    });
  });

   describe('cancelManualAlignment', () => {
    it('should dispatch drawing compare cancel manual align action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.cancelManualAlignment();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.cancelManualAlignment());
    });
  });
});
