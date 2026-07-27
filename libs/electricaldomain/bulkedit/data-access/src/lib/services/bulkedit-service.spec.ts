import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

import { BulkEditService } from './bulkedit-service';
import { BulkEditDataAccessConfig } from '../config/bulkedit.config';
import {
  ApplyResponseForMultipleBoards,
  ApplyResponseForMultipleProtectiveDevices,
  DeviceOwnershipFilter,
  DisplayableDeviceCombination,
  ProtectiveDeviceCombinationBulkResponse,
} from '../+state/bulkedit.models';
import { CircuitProtectionDeviceType, Regulation } from '@hcworkspace/electricaldomain/common/data-access';

describe('BulkEditService', () => {
  let service: BulkEditService;
  let httpClientMock: Pick<HttpClient, 'post'>;
  let translocoServiceMock: Pick<TranslocoService, 'getActiveLang' | 'getDefaultLang'>;

  const config: BulkEditDataAccessConfig = {
    production: false,
    viewProject_URI: 'http://view-project-api',
    cableLogic_URI: 'http://cable-api',
    loadLogic_URI: 'http://load-api',
    distributionBoardLogic_URI: 'http://distributionboard-api',
    protectiveDeviceLogic_URI: 'http://protective-device-api',
  };

  const createProtectiveDeviceCombination = (
    overrides: Partial<DisplayableDeviceCombination> = {}
  ): DisplayableDeviceCombination =>
    ({
      ownerId: 'owner-1',
      locationId: 'loc-1',
      displayableOwnerName: 'Owner 1',
      protectedComponentName: 'Component 1',
      ...overrides,
    }) as DisplayableDeviceCombination;

  const createApplyResponse = (
    overrides: Partial<ApplyResponseForMultipleProtectiveDevices> = {}
  ): ApplyResponseForMultipleProtectiveDevices => ({
    success: true,
    errors: [],
    eventIds: [],
    warningsByProtectiveDeviceId: {},
    errorsByProtectiveDeviceId: {},
    updatedProtectiveDeviceIds: [],
    failedProtectiveDeviceIds: [],
    ...overrides,
  });

  beforeEach(() => {
    jest.resetAllMocks();

    httpClientMock = {
      post: jest.fn(),
    };

    translocoServiceMock = {
      getActiveLang: jest.fn().mockReturnValue('en'),
      getDefaultLang: jest.fn().mockReturnValue('en'),
    };

    TestBed.configureTestingModule({
      providers: [
        BulkEditService,
        { provide: HttpClient, useValue: httpClientMock },
        { provide: BulkEditDataAccessConfig, useValue: config },
        { provide: TranslocoService, useValue: translocoServiceMock },
      ],
    });

    service = TestBed.inject(BulkEditService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBulkProtectiveDevices', () => {
    it('should post to the protective-device bulk endpoint with the provided filter and language header', () => {
      // Arrange
      const filter: DeviceOwnershipFilter[] = [{ ownerId: 'owner-1', locationId: 'loc-1' }];
      const response = [createProtectiveDeviceCombination()];
      (httpClientMock.post as jest.Mock).mockReturnValue(of(response));

      // Act
      service.getBulkProtectiveDevices('proj-1', filter).subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://protective-device-api/DeviceCombination/getProtectiveDevices/proj-1',
        filter,
        { headers: { 'Accept-Language': 'en' } }
      );
    });

    it('should post an empty array when the filter is null', () => {
      // Arrange
      (httpClientMock.post as jest.Mock).mockReturnValue(of([]));

      // Act
      service.getBulkProtectiveDevices('proj-1', null).subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://protective-device-api/DeviceCombination/getProtectiveDevices/proj-1',
        [],
        { headers: { 'Accept-Language': 'en' } }
      );
    });

    it('should fall back to the default language when no active language exists', () => {
      // Arrange
      (translocoServiceMock.getActiveLang as jest.Mock).mockReturnValue(null);
      (translocoServiceMock.getDefaultLang as jest.Mock).mockReturnValue('de');
      (httpClientMock.post as jest.Mock).mockReturnValue(of([]));

      // Act
      service.getBulkProtectiveDevices('proj-1', []).subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://protective-device-api/DeviceCombination/getProtectiveDevices/proj-1',
        [],
        { headers: { 'Accept-Language': 'de' } }
      );
    });
    it('should return a ProtectiveDeviceCombinationBulkResponse with devices and regulation', () => {
      // Arrange
      const response: ProtectiveDeviceCombinationBulkResponse = {
        devices: [createProtectiveDeviceCombination()],
        regulation: Regulation.Nen,
      };
      (httpClientMock.post as jest.Mock).mockReturnValue(of(response));
      let result: ProtectiveDeviceCombinationBulkResponse | undefined;

      // Act
      service.getBulkProtectiveDevices('proj-1', null).subscribe((r) => (result = r));

      // Assert
      expect(result?.devices).toHaveLength(1);
      expect(result?.devices[0].ownerId).toBe('owner-1');
      expect(result?.regulation).toBe(Regulation.Nen);
    });
  });

  describe('batchApplyProtectiveDevices', () => {
    it('should post only backend-owned device-combination fields to the protective-device batch apply endpoint', () => {
      // Arrange
      const proposedStates = [
        createProtectiveDeviceCombination({
          ownerId: 'owner-1',
          locationId: 'loc-1',
          hasRcd: true,
          ocpd: {
            id: 'ocpd-1',
            protectiveDeviceType: {
              pdKey: {
                manufacturer: 'M1',
                family: 'F1',
                type: 'T1',
                protection: 'P1',
              },
              circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
            },
            isAutoRating: false,
            rating: 20,
            manufacturer: 'M1',
            family: 'F1',
            type: 'T1',
            protection: 'P1',
            isExemptFromEarthFaultSelectivityChecks: false,
          },
        }),
        createProtectiveDeviceCombination({
          ownerId: 'owner-2',
          locationId: 'loc-2',
          displayableOwnerName: 'Owner 2 display',
          rcd: {
            id: 'rcd-1',
            protectiveDeviceType: {
              pdKey: {
                manufacturer: 'M2',
                family: 'F2',
                type: 'T2',
                protection: 'P2',
              },
              circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnRcd,
            },
            isAutoRating: true,
            rating: 30,
            manufacturer: null,
            family: null,
            type: null,
            protection: null,
            isExemptFromEarthFaultSelectivityChecks: true,
          },
          hasAfdd: false,
        }),
      ];
      const response = createApplyResponse({ updatedProtectiveDeviceIds: ['pd-1'] });
      (httpClientMock.post as jest.Mock).mockReturnValue(of(response));
      const expectedPayload = proposedStates.map(({ ownerId, locationId, ocpd, rcd, afdd }) => ({
        ownerId,
        locationId,
        ocpd: ocpd ?? null,
        rcd: rcd ?? null,
        afdd: afdd ?? null,
      }));

      // Act
      service.batchApplyProtectiveDevices('proj-1', proposedStates).subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://protective-device-api/DeviceCombination/batchapply/proj-1',
        expectedPayload
      );
    });
  });

  describe('batchApplyDistributionBoards', () => {
    it('should post proposed states to the distribution-board batch apply endpoint with language header', () => {
      // Arrange
      const proposedStates = [{ id: 'db-1', name: 'DB 1', connectionType: 2, noOfWays: 10 }] as any[];
      const response = { success: true } as ApplyResponseForMultipleBoards;
      (httpClientMock.post as jest.Mock).mockReturnValue(of(response));

      // Act
      service.batchApplyDistributionBoards('proj-1', proposedStates).subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://distributionboard-api/distributionboard/batchapply/proj-1',
        proposedStates,
        { headers: { 'Accept-Language': 'en' } }
      );
    });
  });

  describe('getBulkDistributionBoards', () => {
    it('should post boardIds to the getBoards endpoint with language header', () => {
      // Arrange
      const boardIds = ['db-1', 'db-2'];
      const response = [{ id: 'db-1' }, { id: 'db-2' }] as any[];
      (httpClientMock.post as jest.Mock).mockReturnValue(of(response));

      // Act
      service.getBulkDistributionBoards('proj-1', boardIds).subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://distributionboard-api/distributionboard/getBoards/proj-1',
        boardIds,
        { headers: { 'Accept-Language': 'en' } }
      );
    });

    it('should post an empty array when boardIds are not provided', () => {
      // Arrange
      (httpClientMock.post as jest.Mock).mockReturnValue(of([]));

      // Act
      service.getBulkDistributionBoards('proj-1').subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://distributionboard-api/distributionboard/getBoards/proj-1',
        [],
        { headers: { 'Accept-Language': 'en' } }
      );
    });

    it('should fall back to default language when no active language exists', () => {
      // Arrange
      (translocoServiceMock.getActiveLang as jest.Mock).mockReturnValue(null);
      (translocoServiceMock.getDefaultLang as jest.Mock).mockReturnValue('de');
      (httpClientMock.post as jest.Mock).mockReturnValue(of([]));

      // Act
      service.getBulkDistributionBoards('proj-1', ['db-1']).subscribe();

      // Assert
      expect(httpClientMock.post).toHaveBeenCalledWith(
        'http://distributionboard-api/distributionboard/getBoards/proj-1',
        ['db-1'],
        { headers: { 'Accept-Language': 'de' } }
      );
    });
  });
});
