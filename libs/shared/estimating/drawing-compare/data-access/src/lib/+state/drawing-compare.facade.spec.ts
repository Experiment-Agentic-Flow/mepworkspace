import { StoreModule } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import * as DrawingCompareSelectors from './drawing-compare.selectors';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { DrawingCompareFacade } from './drawing-compare.facade';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';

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
        originalDrawing: { id: 'drawing1' } as Drawing,
        revisedDrawing: { id: 'drawing2' } as Drawing,
        realignMode: true,
      };

      subject.drawingCompareActivated(drawingCompareConfig);

      expect(dispatchSpy).toHaveBeenCalledWith(
        DrawingCompareActions.drawingCompareActivated({ drawingCompareConfig: drawingCompareConfig })
      );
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

      const realignDrawingOverlay = { id: 'overlay1' } as DrawingOverlay;

      subject.realignDrawingActivated(realignDrawingOverlay);

      expect(dispatchSpy).toHaveBeenCalledWith(
        DrawingCompareActions.realignDrawingActivated({ realignDrawingOverlay: realignDrawingOverlay })
      );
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

  describe('drawingCompareMode', () => {
    it('should provide the drawing compare mode as signal', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getDrawingCompareMode, true);
      store.refreshState();
      const subject = TestBed.inject(DrawingCompareFacade);

      expect(subject.drawingCompareMode()).toEqual(true);
    });
  });

  describe('drawingCompareConfig', () => {
    it('should provide the drawing compare config as signal', () => {
      const store = TestBed.inject(MockStore);
      const mockConfig = { originalDrawing: { id: 'd1' } } as any;
      store.overrideSelector(DrawingCompareSelectors.getDrawingCompareConfig, mockConfig);
      store.refreshState();
      const subject = TestBed.inject(DrawingCompareFacade);

      expect(subject.drawingCompareConfig()).toEqual(mockConfig);
    });
  });

  describe('realignDrawingOverlay', () => {
    it('should provide the realign drawing overlay as signal', () => {
      const store = TestBed.inject(MockStore);
      const mockOverlay = { id: 'overlay1' } as DrawingOverlay;
      store.overrideSelector(DrawingCompareSelectors.getRealignDrawingOverlay, mockOverlay);
      store.refreshState();
      const subject = TestBed.inject(DrawingCompareFacade);

      expect(subject.realignDrawingOverlay()).toEqual(mockOverlay);
    });
  });

  describe('manualAlignmentInProgress$', () => {
    it('should provide the manual alignment in progress state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getManualAlignmentInProgress, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      let result: boolean;
      subject.manualAlignmentInProgress$.subscribe((value) => (result = value));

      expect(result).toEqual(true);
    });
  });

  describe('drawingCompareMatrix$', () => {
    it('should provide the drawing compare matrix', () => {
      const store = TestBed.inject(MockStore);
      const mockMatrix = [1, 0, 0, 0, 1, 0] as any;
      store.overrideSelector(DrawingCompareSelectors.getDrawingCompareMatrix, mockMatrix);
      const subject = TestBed.inject(DrawingCompareFacade);

      let result: any;
      subject.drawingCompareMatrix$.subscribe((value) => (result = value));

      expect(result).toEqual(mockMatrix);
    });
  });

  describe('isAutoAlignComplete$', () => {
    it('should provide the auto align complete state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getIsAutoAlignComplete, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      let result: boolean;
      subject.isAutoAlignComplete$.subscribe((value) => (result = value));

      expect(result).toEqual(true);
    });
  });

  describe('isDrawingAlignError$', () => {
    it('should provide the drawing align error state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getIsDrawingAlignError, true);
      const subject = TestBed.inject(DrawingCompareFacade);

      let result: boolean;
      subject.isDrawingAlignError$.subscribe((value) => (result = value));

      expect(result).toEqual(true);
    });
  });

  describe('completeManualAlignment', () => {
    it('should dispatch manualAlignComplete action with the matrix', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const matrix: TransformMatrix = [1, 0, 0, 0, 1, 0] as unknown as TransformMatrix;

      subject.completeManualAlignment(matrix);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.manualAlignComplete({ matrix }));
    });
  });

  describe('manuallyAlignDrawings', () => {
    it('should dispatch manuallyAlignDrawings action with drawing points', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const drawingPoints = [
        { key: 'x1', value: 10 },
        { key: 'y1', value: 20 },
      ];

      subject.manuallyAlignDrawings(drawingPoints);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.manuallyAlignDrawings({ drawingPoints }));
    });
  });

  describe('automaticallyAlignDrawings', () => {
    it('should dispatch automaticallyAlignDrawings action with all params', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.automaticallyAlignDrawings('http://img1.png', 'http://img2.png', 500, 0.8, 'matrix-string', 90);

      expect(dispatchSpy).toHaveBeenCalledWith(
        DrawingCompareActions.automaticallyAlignDrawings({
          image1Url: 'http://img1.png',
          image2Url: 'http://img2.png',
          features: 500,
          percent: 0.8,
          baseMatrix: 'matrix-string',
          rotation: 90,
        })
      );
    });

    it('should use null and 0 as defaults for baseMatrix and rotation', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.automaticallyAlignDrawings('http://img1.png', 'http://img2.png', 500, 0.8);

      expect(dispatchSpy).toHaveBeenCalledWith(
        DrawingCompareActions.automaticallyAlignDrawings({
          image1Url: 'http://img1.png',
          image2Url: 'http://img2.png',
          features: 500,
          percent: 0.8,
          baseMatrix: null,
          rotation: 0,
        })
      );
    });
  });

  describe('resetDrawingCompareMatrix', () => {
    it('should dispatch resetDrawingCompareMatrix action', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.resetDrawingCompareMatrix();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.resetDrawingCompareMatrix());
    });
  });

  describe('drawingComparePanelVisible', () => {
    it('should provide the drawing compare panel visible state as signal', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(DrawingCompareSelectors.getDrawingComparePanelVisible, true);
      store.refreshState();
      const subject = TestBed.inject(DrawingCompareFacade);

      expect(subject.drawingComparePanelVisible()).toBe(true);
    });
  });

  describe('showDrawingCompareSidePanel', () => {
    it('should dispatch set panel visible action with true', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.showDrawingCompareSidePanel();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.setDrawingComparePanelVisible({ visible: true }));
    });
  });

  describe('hideDrawingCompareSidePanel', () => {
    it('should dispatch set panel visible action with false', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      subject.hideDrawingCompareSidePanel();

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.setDrawingComparePanelVisible({ visible: false }));
    });
  });

  describe('activeOverlay', () => {
    it('should provide the active overlay as signal', () => {
      const store = TestBed.inject(MockStore);
      const mockOverlay = { id: 'overlay1' } as DrawingOverlay;
      store.overrideSelector(DrawingCompareSelectors.getActiveOverlay, mockOverlay);
      store.refreshState();
      const subject = TestBed.inject(DrawingCompareFacade);

      expect(subject.activeOverlay()).toEqual(mockOverlay);
    });
  });

  describe('setActiveOverlay', () => {
    it('should dispatch set active overlay action with the overlay', () => {
      const store = TestBed.inject(MockStore);
      const subject = TestBed.inject(DrawingCompareFacade);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const overlay: DrawingOverlay = { id: 'overlay1' } as DrawingOverlay;

      subject.setActiveOverlay(overlay);

      expect(dispatchSpy).toHaveBeenCalledWith(DrawingCompareActions.setActiveOverlay({ overlay }));
    });
  });
});
