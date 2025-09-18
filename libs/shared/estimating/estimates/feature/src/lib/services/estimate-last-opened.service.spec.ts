import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateInfo, UserEstimateLastOpenedMap } from '@hcworkspace/shared/estimating/estimates/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MockService } from 'ng-mocks';
import { EstimateLastOpenedService, ESTIMATES_LAST_OPENED_STORAGE_KEY } from './estimate-last-opened.service';

describe('EstimateLastOpenedService', () => {
  let service: EstimateLastOpenedService;
  let authenticateApi: AuthenticateApi;
  let localStorageService: LocalStorageService;

  const TEST_USER_ID = 'test-user-123';
  const STORAGE_KEY = ESTIMATES_LAST_OPENED_STORAGE_KEY;

  // Test data
  const mockLastOpenedMap: UserEstimateLastOpenedMap = {
    [TEST_USER_ID]: [
      { estimateId: 'estimate-1', lastOpenedTimestamp: new Date(2025, 8, 15) },
      { estimateId: 'estimate-2', lastOpenedTimestamp: new Date(2025, 8, 16) },
    ],
  };

  beforeEach(() => {
    // Mock AuthenticateApi
    authenticateApi = MockService(AuthenticateApi, { userId: signal(TEST_USER_ID) });

    // Mock LocalStorageService
    localStorageService = MockService(LocalStorageService);

    TestBed.configureTestingModule({
      providers: [
        EstimateLastOpenedService,
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: LocalStorageService, useValue: localStorageService },
      ],
    });

    service = TestBed.inject(EstimateLastOpenedService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('updateEstimateLastOpened', () => {
    it('should create a new entry when no data exists in storage', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);
      const expectedLastOpenedMap: UserEstimateLastOpenedMap = {
        [TEST_USER_ID]: [{ estimateId: 'estimate-1', lastOpenedTimestamp: expect.any(Date) }],
      };

      // Act
      service.updateEstimateLastOpened('estimate-1');

      // Assert
      expect(localStorageSetSpy).toHaveBeenCalledWith(STORAGE_KEY, expectedLastOpenedMap);
    });

    it('should update an existing entry if estimate already exists for user', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      const initialDate = new Date(2025, 8, 15);
      const initialData: UserEstimateLastOpenedMap = {
        [TEST_USER_ID]: [{ estimateId: 'estimate-1', lastOpenedTimestamp: initialDate }],
      };
      jest.spyOn(localStorageService, 'get').mockReturnValue(initialData);

      // Act
      service.updateEstimateLastOpened('estimate-1');

      // Assert
      expect(localStorageSetSpy).toHaveBeenCalledWith(
        STORAGE_KEY,
        expect.objectContaining({
          [TEST_USER_ID]: [
            expect.objectContaining({
              estimateId: 'estimate-1',
              lastOpenedTimestamp: expect.any(Date),
            }),
          ],
        })
      );
    });

    it('should add a new entry if estimate does not exist for user', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      const initialData: UserEstimateLastOpenedMap = {
        [TEST_USER_ID]: [{ estimateId: 'estimate-1', lastOpenedTimestamp: new Date(2025, 8, 15) }],
      };
      jest.spyOn(localStorageService, 'get').mockReturnValue(initialData);

      // Act
      service.updateEstimateLastOpened('estimate-2');

      // Assert
      expect(localStorageSetSpy).toHaveBeenCalledWith(
        STORAGE_KEY,
        expect.objectContaining({
          [TEST_USER_ID]: expect.arrayContaining([
            expect.objectContaining({ estimateId: 'estimate-1' }),
            expect.objectContaining({ estimateId: 'estimate-2', lastOpenedTimestamp: expect.any(Date) }),
          ]),
        })
      );

      // Verify the array now has two items
      const updatedArray = (localStorageService.set as jest.Mock).mock.calls[0][1][TEST_USER_ID];
      expect(updatedArray.length).toBe(2);
    });

    it('should initialize user array if it does not exist', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSetSpy = jest.spyOn(localStorageService, 'set');
      const initialData: UserEstimateLastOpenedMap = {
        'other-user': [{ estimateId: 'estimate-x', lastOpenedTimestamp: new Date() }],
      };
      jest.spyOn(localStorageService, 'get').mockReturnValue(initialData);

      // Act
      service.updateEstimateLastOpened('estimate-1');

      // Assert
      expect(localStorageSetSpy).toHaveBeenCalledWith(
        STORAGE_KEY,
        expect.objectContaining({
          'other-user': expect.any(Array),
          [TEST_USER_ID]: [
            expect.objectContaining({
              estimateId: 'estimate-1',
              lastOpenedTimestamp: expect.any(Date),
            }),
          ],
        })
      );
    });
  });

  describe('getEstimatesLastOpened', () => {
    it('should return empty object when no data exists in storage', () => {
      // Arrange
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);

      // Act
      const result = service.getEstimatesLastOpened();

      // Assert
      expect(result).toEqual({});
      expect(localStorageService.get).toHaveBeenCalledWith(STORAGE_KEY);
    });

    it('should return the data from storage', () => {
      // Arrange
      jest.spyOn(localStorageService, 'get').mockReturnValue(mockLastOpenedMap);

      // Act
      const result = service.getEstimatesLastOpened();

      // Assert
      expect(result).toEqual(mockLastOpenedMap);
      expect(localStorageService.get).toHaveBeenCalledWith(STORAGE_KEY);
    });
  });

  describe('enrichEstimatesWithLastOpenedDates', () => {
    it('should add lastOpenedDate to estimates with matching ids', () => {
      // Arrange
      const mockEstimates: EstimateInfo[] = [
        { id: 'estimate-1', name: 'Estimate 1' } as EstimateInfo,
        { id: 'estimate-2', name: 'Estimate 2' } as EstimateInfo,
        { id: 'estimate-3', name: 'Estimate 3' } as EstimateInfo,
      ];

      const lastOpenedDate1 = new Date(2025, 8, 15);
      const lastOpenedDate2 = new Date(2025, 8, 16);

      jest.spyOn(localStorageService, 'get').mockReturnValue(mockLastOpenedMap);

      // Act
      const result = service.enrichEstimatesWithLastOpenedDates(mockEstimates);

      // Assert
      expect(result.length).toBe(3);
      expect(result[0].lastOpenedDate).toEqual(lastOpenedDate1);
      expect(result[1].lastOpenedDate).toEqual(lastOpenedDate2);
      expect(result[2].lastOpenedDate).toBeNull();
    });

    it('should return the original array with null lastOpenedDate if no last opened data exists', () => {
      // Arrange
      const mockEstimates: EstimateInfo[] = [
        { id: 'estimate-1', name: 'Estimate 1' } as EstimateInfo,
        { id: 'estimate-2', name: 'Estimate 2' } as EstimateInfo,
      ];

      // Mock no data in storage
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);

      // Act
      const result = service.enrichEstimatesWithLastOpenedDates(mockEstimates);

      // Assert
      expect(result.length).toBe(2);
      expect(result[0].lastOpenedDate).toBeNull();
      expect(result[1].lastOpenedDate).toBeNull();
      expect(localStorageService.get).toHaveBeenCalledWith(STORAGE_KEY);
    });

    it('should handle empty estimates array', () => {
      // Arrange
      const mockEstimates: EstimateInfo[] = [];
      jest.spyOn(localStorageService, 'get').mockReturnValue(mockLastOpenedMap);

      // Act
      const result = service.enrichEstimatesWithLastOpenedDates(mockEstimates);

      // Assert
      expect(result).toEqual([]);
    });

    it('should handle missing user data in the storage', () => {
      // Arrange
      const mockEstimates: EstimateInfo[] = [{ id: 'estimate-1', name: 'Estimate 1' } as EstimateInfo];

      // Storage has data but not for the current user
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        'different-user-id': [{ estimateId: 'estimate-1', lastOpenedTimestamp: new Date() }],
      });

      // Act
      const result = service.enrichEstimatesWithLastOpenedDates(mockEstimates);

      // Assert
      expect(result.length).toBe(1);
      expect(result[0].lastOpenedDate).toBeNull();
    });
  });
});
