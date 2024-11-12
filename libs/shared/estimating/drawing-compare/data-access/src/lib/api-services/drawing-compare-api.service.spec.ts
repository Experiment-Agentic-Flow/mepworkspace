import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';
import { DrawingCompareApiService } from './drawing-compare-api.service';

describe('DrawingCompareApiService', () => {
  let drawingCompareFacade: DrawingCompareFacade;

  beforeEach(() => {
    drawingCompareFacade = MockService(DrawingCompareFacade, {
      showDrawingCompareSidePanel$: of(false),
      showNewVersionOverlay$: of(false),
      showNewVersionToast$: of(false),
      toggleDrawingCompareSidePanel: jest.fn(),
      toggleNewVersionOverlay: jest.fn(),
      toggleNewVersionToast: jest.fn(),
      setDrawingCompareMode: jest.fn(),
    });

    jest.spyOn(drawingCompareFacade, 'toggleDrawingCompareSidePanel');
    jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');
    jest.spyOn(drawingCompareFacade, 'toggleNewVersionToast');

    TestBed.configureTestingModule({
      providers: [
        DrawingCompareApiService,
        provideMockStore({}),
        { provide: DrawingCompareFacade, useValue: drawingCompareFacade },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('showDrawingCompareSidePanel$', () => {
    it('should represent toggle state for the drawing compare side panel', () => {
      drawingCompareFacade.showDrawingCompareSidePanel$ = of(true);
      const subject = TestBed.inject(DrawingCompareApiService);
      let toggle: boolean = false;
      subject.showDrawingCompareSidePanel$.subscribe((value) => (toggle = value));

      expect(toggle).toEqual(true);
    });
  });

  describe('showNewVersionOverlay$', () => {
    it('should represent toggle state for new version overlay', () => {
      drawingCompareFacade.showNewVersionOverlay$ = of(true);
      const subject = TestBed.inject(DrawingCompareApiService);
      let toggle: boolean = false;
      subject.showNewVersionOverlay$.subscribe((value) => (toggle = value));

      expect(toggle).toEqual(true);
    });
  });

  describe('showNewVersionToast$', () => {
    it('should represent toggle state for new version toast', () => {
      drawingCompareFacade.showNewVersionToast$ = of(true);
      const subject = TestBed.inject(DrawingCompareApiService);
      let toggle: boolean = false;
      subject.showNewVersionToast$.subscribe((value) => (toggle = value));

      expect(toggle).toEqual(true);
    });
  });

  describe('toggleDrawingCompareSidePanel', () => {
    it('should call drawing compare facade to toggle the drawing compare side panel', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.toggleDrawingCompareSidePanel(true);

      expect(drawingCompareFacade.toggleDrawingCompareSidePanel).toHaveBeenCalledWith(true);
    });
  });

  describe('toggleNewVersionOverlay', () => {
    it('should call drawing compare facade to toggle the new version drawing overlay', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.toggleNewVersionOverlay(true);

      expect(drawingCompareFacade.toggleNewVersionOverlay).toHaveBeenCalledWith(true);
    });
  });

  describe('toggleNewVersionToast', () => {
    it('should call drawing compare facade to toggle the new version toast', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.toggleNewVersionToast(true);

      expect(drawingCompareFacade.toggleNewVersionToast).toHaveBeenCalledWith(true);
    });
  });

  describe('setDrawingCompareMode', () => {
    it('should call set drawing compare mode', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.setDrawingCompareMode(true);

      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(true);
    });
  });
});
