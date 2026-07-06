import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';
import { DrawingCompareApiService } from './drawing-compare-api.service';

describe('DrawingCompareApiService', () => {
  let drawingCompareFacade: DrawingCompareFacade;

  beforeEach(() => {
    drawingCompareFacade = MockService(DrawingCompareFacade, {
      drawingCompareConfig: signal(null),
      setDrawingCompareMode: jest.fn(),
      drawingComparePanelVisible: signal(false),
      showDrawingCompareSidePanel: jest.fn(),
      hideDrawingCompareSidePanel: jest.fn(),
    });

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

  describe('drawingCompareMode$', () => {
    it('should return drawing compare mode', () => {
      drawingCompareFacade.drawingCompareMode$ = of(true);
      const subject = TestBed.inject(DrawingCompareApiService);
      let toggle: boolean = false;
      subject.drawingCompareMode$.subscribe((value) => (toggle = value));

      expect(toggle).toEqual(true);
    });
  });

  describe('setDrawingCompareMode', () => {
    it('should call set drawing compare mode', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.setDrawingCompareMode(true);

      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(true);
    });
  });

  describe('isAlignmentInProgress', () => {
    it('should return true if config is defined', () => {
      const config = signal<DrawingCompareConfig>(null);
      jest.spyOn(drawingCompareFacade, 'drawingCompareConfig').mockImplementation(config);

      const subject = TestBed.inject(DrawingCompareApiService);
      expect(subject.isAlignmentInProgress()).toEqual(false);

      config.set({} as DrawingCompareConfig);
      expect(subject.isAlignmentInProgress()).toEqual(true);
    });
  });

  describe('drawingComparePanelVisible', () => {
    it('should return drawing compare panel visible', () => {
      drawingCompareFacade.drawingComparePanelVisible = signal(true);
      const subject = TestBed.inject(DrawingCompareApiService);
      expect(subject.drawingComparePanelVisible()).toEqual(true);
    });
  });

  describe('showDrawingCompareSidePanel', () => {
    it('should call show drawing compare side panel', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.showDrawingCompareSidePanel();
      expect(drawingCompareFacade.showDrawingCompareSidePanel).toHaveBeenCalled();
    });
  });

  describe('hideDrawingCompareSidePanel', () => {
    it('should call hide drawing compare side panel', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.hideDrawingCompareSidePanel();
      expect(drawingCompareFacade.hideDrawingCompareSidePanel).toHaveBeenCalled();
    });
  });
  
});
