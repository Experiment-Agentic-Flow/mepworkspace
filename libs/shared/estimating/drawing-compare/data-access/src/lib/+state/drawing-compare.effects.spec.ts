import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { hot, cold } from 'jest-marbles';

import { DrawingCompareEffects } from './drawing-compare.effects';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareService } from '../services/drawing-compare.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';

describe('DrawingCompareEffects', () => {
  let actions$: Observable<any>;
  let effects: DrawingCompareEffects;
  let drawingCompareService: jest.Mocked<DrawingCompareService>;
  let toastService: jest.Mocked<MepToastService>;
  let translocoService: jest.Mocked<TranslocoService>;

  const mockDrawingCompareService: Partial<jest.Mocked<DrawingCompareService>> = {
    manuallyAlignDrawings: jest.fn(),
    automaticallyAlignDrawings: jest.fn(),
  };

  const mockToastService: Partial<jest.Mocked<MepToastService>> = {
    error: jest.fn(),
  };

  const mockTranslocoService: Partial<jest.Mocked<TranslocoService>> = {
    translate: jest.fn().mockReturnValue('drawingCompareFailed'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingCompareEffects,
        provideMockActions(() => actions$),
        { provide: DrawingCompareService, useValue: mockDrawingCompareService },
        { provide: MepToastService, useValue: mockToastService },
        { provide: TranslocoService, useValue: mockTranslocoService },
      ],
    });

    effects = TestBed.inject(DrawingCompareEffects);
    drawingCompareService = TestBed.inject(DrawingCompareService) as jest.Mocked<DrawingCompareService>;
    toastService = TestBed.inject(MepToastService) as jest.Mocked<MepToastService>;
    translocoService = TestBed.inject(TranslocoService) as jest.Mocked<TranslocoService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('manualAlignDrawings$', () => {
    const drawingPoints = [
      { key: 'x1', value: 10 },
      { key: 'y1', value: 20 },
    ];

    it('should dispatch manuallyAlignDrawingsSuccess on success', () => {
      const matrix: [] = [1, 0, 0, 0, 1, 0] as unknown as [];
      const action = DrawingCompareActions.manuallyAlignDrawings({ drawingPoints });
      const completion = DrawingCompareActions.manuallyAlignDrawingsSuccess({ matrix });

      actions$ = hot('-a', { a: action });
      drawingCompareService.manuallyAlignDrawings.mockReturnValue(cold('-b|', { b: matrix }));

      expect(effects.manualAlignDrawings$).toBeObservable(hot('--c', { c: completion }));
    });

    it('should dispatch manuallyAlignDrawingsError and show toast on error', () => {
      const action = DrawingCompareActions.manuallyAlignDrawings({ drawingPoints });
      const completion = DrawingCompareActions.manuallyAlignDrawingsError();

      actions$ = hot('-a', { a: action });
      drawingCompareService.manuallyAlignDrawings.mockReturnValue(cold('-#', {}, new Error('API error')));

      expect(effects.manualAlignDrawings$).toBeObservable(hot('--c', { c: completion }));
    });

    it('should call toastService.error on failure', () => {
      const action = DrawingCompareActions.manuallyAlignDrawings({ drawingPoints });

      actions$ = of(action);
      drawingCompareService.manuallyAlignDrawings.mockReturnValue(throwError(() => new Error('API error')));

      effects.manualAlignDrawings$.subscribe();

      expect(toastService.error).toHaveBeenCalledWith('drawingCompareFailed');
    });

    it('should call translocoService.translate with the correct key on failure', () => {
      const action = DrawingCompareActions.manuallyAlignDrawings({ drawingPoints });

      actions$ = of(action);
      drawingCompareService.manuallyAlignDrawings.mockReturnValue(throwError(() => new Error('API error')));

      effects.manualAlignDrawings$.subscribe();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed'
      );
    });
  });

  describe('automaticAlignDrawings$', () => {
    const alignParams = {
      image1Url: 'http://image1.png',
      image2Url: 'http://image2.png',
      features: 500,
      percent: 0.8,
      baseMatrix: '1,0,0,0,1,0',
      rotation: 0,
    };

    it('should dispatch automaticallyAlignDrawingsSuccess on success', () => {
      const matrix: [] = [1, 0, 0, 0, 1, 0] as unknown as [];
      const action = DrawingCompareActions.automaticallyAlignDrawings(alignParams);
      const completion = DrawingCompareActions.automaticallyAlignDrawingsSuccess({ matrix });

      actions$ = hot('-a', { a: action });
      drawingCompareService.automaticallyAlignDrawings.mockReturnValue(cold('-b|', { b: matrix }));

      expect(effects.automaticAlignDrawings$).toBeObservable(hot('--c', { c: completion }));
    });

    it('should dispatch automaticallyAlignDrawingsError and show toast on error', () => {
      const action = DrawingCompareActions.automaticallyAlignDrawings(alignParams);
      const completion = DrawingCompareActions.automaticallyAlignDrawingsError();

      actions$ = hot('-a', { a: action });
      drawingCompareService.automaticallyAlignDrawings.mockReturnValue(cold('-#', {}, new Error('API error')));

      expect(effects.automaticAlignDrawings$).toBeObservable(hot('--c', { c: completion }));
    });

    it('should call toastService.error on failure', () => {
      const action = DrawingCompareActions.automaticallyAlignDrawings(alignParams);

      actions$ = of(action);
      drawingCompareService.automaticallyAlignDrawings.mockReturnValue(throwError(() => new Error('API error')));

      effects.automaticAlignDrawings$.subscribe();

      expect(toastService.error).toHaveBeenCalledWith('drawingCompareFailed');
    });

    it('should call translocoService.translate with the correct key on failure', () => {
      const action = DrawingCompareActions.automaticallyAlignDrawings(alignParams);

      actions$ = of(action);
      drawingCompareService.automaticallyAlignDrawings.mockReturnValue(throwError(() => new Error('API error')));

      effects.automaticAlignDrawings$.subscribe();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed'
      );
    });

    it('should pass correct arguments to automaticallyAlignDrawings service', () => {
      const matrix: [] = [] as unknown as [];
      const action = DrawingCompareActions.automaticallyAlignDrawings(alignParams);

      actions$ = of(action);
      drawingCompareService.automaticallyAlignDrawings.mockReturnValue(of(matrix));

      effects.automaticAlignDrawings$.subscribe();

      expect(drawingCompareService.automaticallyAlignDrawings).toHaveBeenCalledWith(
        alignParams.image1Url,
        alignParams.image2Url,
        alignParams.features,
        alignParams.percent,
        alignParams.baseMatrix,
        alignParams.rotation
      );
    });
  });
});
