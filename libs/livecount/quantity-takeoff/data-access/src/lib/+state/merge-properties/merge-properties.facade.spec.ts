import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Subject } from 'rxjs';
import * as MergePropertiesActions from './merge-properties.actions';
import * as MergePropertiesSelectors from './merge-properties.selectors';
import { MergePropertiesFacade } from './merge-properties.facade';
import { MergePropertiesDetail, MergePropertiesSourceType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('MergePropertiesFacade', () => {
  let actions$: Subject<any>;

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
    actions$ = new Subject();
    TestBed.configureTestingModule({
      providers: [
        MergePropertiesFacade,
        provideMockStore({ initialState: { mergeProperties: { mergedProperties: [] } } }),
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('loadMergedProperties', () => {
    it('should dispatch loadMergedProperties action with correct jobId', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      subject.loadMergedProperties('job-123');

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(MergePropertiesActions.loadMergedProperties({ jobId: 'job-123' }));
    });
  });

  describe('mergedProperties signal', () => {
    it('should expose mergedProperties as a signal from the store', () => {
      // Arrange
      const expectedProperties: MergePropertiesDetail[] = [mockMergedProperty];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(MergePropertiesSelectors.getMergedProperties, expectedProperties);
      storeMock.refreshState();

      // Act
      const subject = TestBed.inject(MergePropertiesFacade);

      // Assert
      expect(subject.mergedProperties()).toEqual(expectedProperties);
    });
  });

  describe('loadMergedPropertiesSuccess$', () => {
    it('should emit when loadMergedPropertiesSuccess action is dispatched', async () => {
      // Arrange
      const mergedProperties: MergePropertiesDetail[] = [mockMergedProperty];
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.loadMergedPropertiesSuccess$);
      actions$.next(MergePropertiesActions.loadMergedPropertiesSuccess({ mergedProperties }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(MergePropertiesActions.loadMergedPropertiesSuccess({ mergedProperties }));
    });
  });

  describe('loadMergedPropertiesFailure$', () => {
    it('should emit when loadMergedPropertiesFailure action is dispatched', async () => {
      // Arrange
      const error = 'HTTP 500 error';
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.loadMergedPropertiesFailure$);
      actions$.next(MergePropertiesActions.loadMergedPropertiesFailure({ error }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(MergePropertiesActions.loadMergedPropertiesFailure({ error }));
    });
  });

  describe('saveMergedProperty', () => {
    it('should dispatch saveMergedProperty action with correct merged property', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      subject.saveMergedProperty(mockMergedProperty);

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(
        MergePropertiesActions.saveMergedProperty({ mergedProperty: mockMergedProperty })
      );
    });
  });

  describe('saveMergedPropertySuccess$', () => {
    it('should emit when saveMergedPropertySuccess action is dispatched', async () => {
      // Arrange
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.saveMergedPropertySuccess$);
      actions$.next(MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty: mockMergedProperty }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty: mockMergedProperty }));
    });
  });

  describe('saveMergedPropertyFailure$', () => {
    it('should emit when saveMergedPropertyFailure action is dispatched', async () => {
      // Arrange
      const error = new Error('Save failed');
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.saveMergedPropertyFailure$);
      actions$.next(MergePropertiesActions.saveMergedPropertyFailure({ error }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(MergePropertiesActions.saveMergedPropertyFailure({ error }));
    });
  });

  describe('checkMergePropertyConflicts', () => {
    it('should dispatch checkMergePropertyConflicts action with correct sources', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      subject.checkMergePropertyConflicts(mockMergedProperty.sources);

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(
        MergePropertiesActions.checkMergePropertyConflicts({ sources: mockMergedProperty.sources })
      );
    });
  });

  describe('checkMergePropertyConflictsSuccess$', () => {
    it('should emit when checkMergePropertyConflictsSuccess action is dispatched', async () => {
      // Arrange
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.checkMergePropertyConflictsSuccess$);
      actions$.next(MergePropertiesActions.checkMergePropertyConflictsSuccess({ hasConflict: true }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(MergePropertiesActions.checkMergePropertyConflictsSuccess({ hasConflict: true }));
    });
  });

  describe('checkMergePropertyConflictsFailure$', () => {
    it('should emit when checkMergePropertyConflictsFailure action is dispatched', async () => {
      // Arrange
      const error = new Error('Check failed');
      const subject = TestBed.inject(MergePropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.checkMergePropertyConflictsFailure$);
      actions$.next(MergePropertiesActions.checkMergePropertyConflictsFailure({ error }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(MergePropertiesActions.checkMergePropertyConflictsFailure({ error }));
    });
  });
});
