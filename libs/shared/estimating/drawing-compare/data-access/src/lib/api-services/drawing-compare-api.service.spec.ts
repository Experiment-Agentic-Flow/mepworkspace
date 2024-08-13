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
      newVersionOverlayToggle$: of(false),
      toggleNewVersionOverlay: jest.fn(),
    });

    jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');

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

  describe('newVersionOverlayToggle$', () => {
    it('should represent toggle state for new version overlay', () => {
      drawingCompareFacade.newVersionOverlayToggle$ = of(true);
      const subject = TestBed.inject(DrawingCompareApiService);
      let toggle: boolean = false;
      subject.newVersionOverlayToggle$.subscribe((value) => (toggle = value));

      expect(toggle).toEqual(true);
    });
  });

  describe('toggleNewVersionOverlay', () => {
    it('should call drawing compare facade to toggle the new version drawing overlay', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.toggleNewVersionOverlay(true);

      expect(drawingCompareFacade.toggleNewVersionOverlay).toHaveBeenCalledWith(true);
    });
  });
});
