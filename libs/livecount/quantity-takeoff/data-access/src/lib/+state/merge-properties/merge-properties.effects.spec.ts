import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import { MergePropertiesService } from '../../services/merge-properties.service';
import * as MergePropertiesActions from './merge-properties.actions';
import { MergePropertiesEffects } from './merge-properties.effects';
import { MergePropertiesDetail, MergePropertiesSourceType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('MergePropertiesEffects', () => {
  let actions$: ReplaySubject<Action>;
  let mergePropertiesService: jest.Mocked<MergePropertiesService>;

  const mockMergedProperty: MergePropertiesDetail = {
    id: 'mp-001',
    jobId: 'job-123',
    name: 'Combined Length',
    isActive: true,
    dataType: 'Length',
    activatedDate: new Date('2026-01-15'),
    sources: [
      {
        id: 'src-1',
        modelId: 'model-1',
        propertySetName: 'Dimensions',
        propName: 'Length',
        sourceType: MergePropertiesSourceType.Model3D,
        order: 0,
      },
    ],
  };

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject(1);
    mergePropertiesService = MockService(MergePropertiesService) as jest.Mocked<MergePropertiesService>;

    TestBed.configureTestingModule({
      providers: [
        MergePropertiesEffects,
        provideMockStore({ initialState: {} }),
        provideMockActions(() => actions$),
        { provide: MergePropertiesService, useFactory: () => mergePropertiesService },
      ],
    });
  });

  describe('loadMergeProperties$', () => {
    it('should dispatch loadMergedPropertiesSuccess on successful service call', (done) => {
      // Arrange
      const mergedProperties: MergePropertiesDetail[] = [mockMergedProperty];
      mergePropertiesService.loadMergedProperties = jest.fn().mockReturnValue(of(mergedProperties));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.loadMergedProperties({ jobId: 'job-123' }));

      // Assert
      effects.loadMergeProperties$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.loadMergedPropertiesSuccess({ mergedProperties }));
        done();
      });
    });

    it('should dispatch loadMergedPropertiesFailure when service throws', (done) => {
      // Arrange
      const error = new Error('Service unavailable');
      mergePropertiesService.loadMergedProperties = jest.fn().mockReturnValue(throwError(() => error));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.loadMergedProperties({ jobId: 'job-123' }));

      // Assert
      effects.loadMergeProperties$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.loadMergedPropertiesFailure({ error }));
        done();
      });
    });

    it('should call mergePropertiesService.loadMergedProperties with the correct jobId', (done) => {
      // Arrange
      mergePropertiesService.loadMergedProperties = jest.fn().mockReturnValue(of([]));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.loadMergedProperties({ jobId: 'job-456' }));

      // Assert
      effects.loadMergeProperties$.subscribe(() => {
        expect(mergePropertiesService.loadMergedProperties).toHaveBeenCalledWith('job-456');
        done();
      });
    });
  });

  describe('saveMergedProperty$', () => {
    it('should dispatch saveMergedPropertySuccess on successful service call', (done) => {
      // Arrange
      const savedProperty: MergePropertiesDetail = { ...mockMergedProperty, id: 'mp-saved' };
      mergePropertiesService.saveMergedProperty = jest.fn().mockReturnValue(of(savedProperty));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.saveMergedProperty({ mergedProperty: mockMergedProperty }));

      // Assert
      effects.saveMergedProperty$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty: savedProperty }));
        done();
      });
    });

    it('should dispatch saveMergedPropertyFailure when service throws', (done) => {
      // Arrange
      const error = new Error('Network error');
      mergePropertiesService.saveMergedProperty = jest.fn().mockReturnValue(throwError(() => error));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.saveMergedProperty({ mergedProperty: mockMergedProperty }));

      // Assert
      effects.saveMergedProperty$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.saveMergedPropertyFailure({ error }));
        done();
      });
    });

    it('should call mergePropertiesService.saveMergedProperty with correct merged property', (done) => {
      // Arrange
      mergePropertiesService.saveMergedProperty = jest.fn().mockReturnValue(of(mockMergedProperty));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.saveMergedProperty({ mergedProperty: mockMergedProperty }));

      // Assert
      effects.saveMergedProperty$.subscribe(() => {
        expect(mergePropertiesService.saveMergedProperty).toHaveBeenCalledWith(mockMergedProperty);
        done();
      });
    });
  });
});
