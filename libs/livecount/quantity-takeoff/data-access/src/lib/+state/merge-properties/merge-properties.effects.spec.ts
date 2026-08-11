import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';
import * as MergePropertiesActions from './merge-properties.actions';
import { MergePropertiesEffects } from './merge-properties.effects';
import { MergePropertiesDetail, MergePropertiesSourceType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('MergePropertiesEffects', () => {
  let actions$: ReplaySubject<Action>;
  let quantityTakeoffService: jest.Mocked<QuantityTakeoffService>;
  let quantityTakeoffOPFSService: jest.Mocked<QuantityTakeoffOPFSService>;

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
    quantityTakeoffService = MockService(QuantityTakeoffService) as jest.Mocked<QuantityTakeoffService>;
    quantityTakeoffOPFSService = MockService(QuantityTakeoffOPFSService) as jest.Mocked<QuantityTakeoffOPFSService>;
    quantityTakeoffOPFSService.applyMergePropertyToExistingItems = jest.fn().mockReturnValue(of(undefined));

    TestBed.configureTestingModule({
      providers: [
        MergePropertiesEffects,
        provideMockStore({ initialState: {} }),
        provideMockActions(() => actions$),
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffService },
        { provide: QuantityTakeoffOPFSService, useFactory: () => quantityTakeoffOPFSService },
      ],
    });
  });

  describe('loadMergeProperties$', () => {
    it('should dispatch loadMergedPropertiesSuccess on successful service call', (done) => {
      // Arrange
      const mergedProperties: MergePropertiesDetail[] = [mockMergedProperty];
      quantityTakeoffService.loadMergedProperties = jest.fn().mockReturnValue(of(mergedProperties));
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
      quantityTakeoffService.loadMergedProperties = jest.fn().mockReturnValue(throwError(() => error));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.loadMergedProperties({ jobId: 'job-123' }));

      // Assert
      effects.loadMergeProperties$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.loadMergedPropertiesFailure({ error }));
        done();
      });
    });

    it('should call quantityTakeoffService.loadMergedProperties with the correct jobId', (done) => {
      // Arrange
      quantityTakeoffService.loadMergedProperties = jest.fn().mockReturnValue(of([]));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.loadMergedProperties({ jobId: 'job-456' }));

      // Assert
      effects.loadMergeProperties$.subscribe(() => {
        expect(quantityTakeoffService.loadMergedProperties).toHaveBeenCalledWith('job-456');
        done();
      });
    });
  });

  describe('saveMergedProperty$', () => {
    it('should dispatch saveMergedPropertySuccess on successful service call', (done) => {
      // Arrange
      const savedProperty: MergePropertiesDetail = { ...mockMergedProperty, id: 'mp-saved' };
      quantityTakeoffService.saveMergedProperty = jest.fn().mockReturnValue(of(savedProperty));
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
      quantityTakeoffService.saveMergedProperty = jest.fn().mockReturnValue(throwError(() => error));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.saveMergedProperty({ mergedProperty: mockMergedProperty }));

      // Assert
      effects.saveMergedProperty$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.saveMergedPropertyFailure({ error }));
        done();
      });
    });

    it('should call quantityTakeoffService.saveMergedProperty with correct merged property', (done) => {
      // Arrange
      quantityTakeoffService.saveMergedProperty = jest.fn().mockReturnValue(of(mockMergedProperty));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.saveMergedProperty({ mergedProperty: mockMergedProperty }));

      // Assert
      effects.saveMergedProperty$.subscribe(() => {
        expect(quantityTakeoffService.saveMergedProperty).toHaveBeenCalledWith(mockMergedProperty);
        done();
      });
    });
  });

  describe('checkMergePropertyConflicts$', () => {
    const mockSources = mockMergedProperty.sources;

    it('should dispatch checkMergePropertyConflictsSuccess on successful service call', (done) => {
      // Arrange
      quantityTakeoffOPFSService.checkMergePropertyConflicts = jest.fn().mockReturnValue(of(true));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.checkMergePropertyConflicts({ sources: mockSources }));

      // Assert
      effects.checkMergePropertyConflicts$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.checkMergePropertyConflictsSuccess({ hasConflict: true }));
        done();
      });
    });

    it('should dispatch checkMergePropertyConflictsFailure when service throws', (done) => {
      // Arrange
      const error = new Error('Service unavailable');
      quantityTakeoffOPFSService.checkMergePropertyConflicts = jest.fn().mockReturnValue(throwError(() => error));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.checkMergePropertyConflicts({ sources: mockSources }));

      // Assert
      effects.checkMergePropertyConflicts$.subscribe((result) => {
        expect(result).toEqual(MergePropertiesActions.checkMergePropertyConflictsFailure({ error }));
        done();
      });
    });

    it('should call quantityTakeoffOPFSService.checkMergePropertyConflicts with the correct sources', (done) => {
      // Arrange
      quantityTakeoffOPFSService.checkMergePropertyConflicts = jest.fn().mockReturnValue(of(false));
      const effects = TestBed.inject(MergePropertiesEffects);

      // Act
      actions$.next(MergePropertiesActions.checkMergePropertyConflicts({ sources: mockSources }));

      // Assert
      effects.checkMergePropertyConflicts$.subscribe(() => {
        expect(quantityTakeoffOPFSService.checkMergePropertyConflicts).toHaveBeenCalledWith(mockSources);
        done();
      });
    });
  });
});
