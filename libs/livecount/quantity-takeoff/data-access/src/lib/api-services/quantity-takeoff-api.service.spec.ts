import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { QuantityTakeoffApiService } from './quantity-takeoff-api.service';
import { QuantityTakeoffManagerFacade } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.facade';

describe('QuantityTakeoffApiService', () => {
  let facadeMock: Partial<QuantityTakeoffManagerFacade>;

  beforeEach(() => {
    facadeMock = {
      objects3DIdentifiers$: of([]),
      handleDeleteTakeoffEntriesSignalRSuccess: jest.fn(),
      handleDeleteTakeoffEntriesSignalRFailure: jest.fn(),
      handleSaveTakeoffWithAnnotationsSignalRSuccess: jest.fn(),
      handleSaveTakeoffWithAnnotationsSignalRFailure: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffApiService,
        { provide: QuantityTakeoffManagerFacade, useValue: facadeMock },
      ],
    });
  });

  describe('objects3DIdentifiers$', () => {
    it('should provide the currently selected 3D object identifiers', () => {
      const identifiers = [{ referenceId: 'reference-id', modelIndices: [1, 2, 3] }];
      facadeMock.objects3DIdentifiers$ = of(identifiers);

      const subject = TestBed.inject(QuantityTakeoffApiService);
      let objects3DIdentifiers: typeof identifiers | undefined;
      subject.objects3DIdentifiers$.subscribe((objects3D) => (objects3DIdentifiers = objects3D));

      expect(objects3DIdentifiers).toEqual(identifiers);
    });
  });

    describe('handleDeleteTakeoffEntriesSignalRSuccess', () => {
    it('should delegate to facade with transactionId', () => {
      const subject = TestBed.inject(QuantityTakeoffApiService);
      const transactionId = 'txn-abc-123';

      subject.handleDeleteTakeoffEntriesSignalRSuccess(transactionId);

      expect(facadeMock.handleDeleteTakeoffEntriesSignalRSuccess).toHaveBeenCalledWith(transactionId);
    });
  });

  describe('handleDeleteTakeoffEntriesSignalRFailure', () => {
    it('should delegate to facade with error message', () => {
      const subject = TestBed.inject(QuantityTakeoffApiService);
      const error = 'Delete entries failed';

      subject.handleDeleteTakeoffEntriesSignalRFailure(error);

      expect(facadeMock.handleDeleteTakeoffEntriesSignalRFailure).toHaveBeenCalledWith(error);
    });
  });

  describe('handleSaveTakeoffWithAnnotationsSignalRSuccess', () => {
    it('should delegate to facade with takeoffEntryIds', () => {
      const subject = TestBed.inject(QuantityTakeoffApiService);
      const takeoffEntryIds = ['entry-1', 'entry-2', 'entry-3'];

      subject.handleSaveTakeoffWithAnnotationsSignalRSuccess(takeoffEntryIds);

      expect(facadeMock.handleSaveTakeoffWithAnnotationsSignalRSuccess).toHaveBeenCalledWith(takeoffEntryIds);
    });
  });

  describe('handleSaveTakeoffWithAnnotationsSignalRFailure', () => {
    it('should delegate to facade with error message', () => {
      const subject = TestBed.inject(QuantityTakeoffApiService);
      const error = 'Save with annotations failed';

      subject.handleSaveTakeoffWithAnnotationsSignalRFailure(error);

      expect(facadeMock.handleSaveTakeoffWithAnnotationsSignalRFailure).toHaveBeenCalledWith(error);
    });
  });
});
