import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffService } from './quantity-takeoff.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import {
  MergePropertiesDetail,
  MergePropertiesSourceType,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Guid } from 'guid-typescript';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ChangeSetUpdateRequest } from '../models/change-set-details';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ManualTakeoffBatchModificationRequest } from '../models/manual-takeoff-batch-modification-request.interface';

describe('QuantityTakeoffService', () => {
  let service: QuantityTakeoffService;
  let httpTestingController: HttpTestingController;
  const selectedEstimatedSubject = new BehaviorSubject<Estimate>(undefined);
  const estimateApiSpy: Partial<EstimatesApi> = {
    selectedEstimate$: selectedEstimatedSubject.asObservable(),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        QuantityTakeoffService,
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: EstimatesApi, useValue: estimateApiSpy },
        provideMockStore(),
      ],
    });
    service = TestBed.inject(QuantityTakeoffService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should make a service call to add takeoff item', () => {
    const newTakeoffItem = {
      id: Guid.create().toString(),
      estimateId: '1',
      itemDescription: 'item desc',
    } as QuantityTakeoffItem;

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    service.addTakeoffItem(newTakeoffItem).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/QuantityTakeoffItem`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(newTakeoffItem);
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush(true);
  });

  it('should make a service call to update takeoff item', () => {
    const estimateId = '1';
    const itemId = '2';

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.getModel3DIndicesAssociatedWithTakeoffItem(estimateId, itemId).subscribe();

    const request = httpTestingController.expectOne(
      `${quantityTakeoffURI}/QuantityTakeoffItem/3DModelElements?estimateId=1&itemId=2`
    );
    expect(request.request.method).toEqual('GET');
  });

  describe('publishTakeoffData', () => {
    it('should make a POST request to publishTakeoffData with correct body and params', () => {
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem, { id: 'item2' } as ConnectFileItem];
      // The EstimatesApi mock returns 'undefined' for selectedEstimateId by default, so override it for this test
      const estimatesApi = TestBed.inject(EstimatesApi) as any;
      estimatesApi.selectedEstimateId = jest.fn().mockReturnValue('est123');

      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.publishTakeoffData(connectFileItems).subscribe();

      const req = httpTestingController.expectOne(
        (r) => r.url === `${quantityTakeoffURI}/takeoffItems/publishTakeoffData` && r.method === 'POST'
      );
      expect(req.request.body).toEqual(connectFileItems);
      expect(req.request.params.get('jobId')).toBe('est123');
      expect(req.request.method).toBe('POST');
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush(true);
    });

    it('should use provided estimateId parameter instead of current estimate', () => {
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem, { id: 'item2' } as ConnectFileItem];
      const customEstimateId = 'custom-estimate-456';

      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.publishTakeoffData(connectFileItems, customEstimateId).subscribe();

      const req = httpTestingController.expectOne(
        (r) => r.url === `${quantityTakeoffURI}/takeoffItems/publishTakeoffData` && r.method === 'POST'
      );
      expect(req.request.body).toEqual(connectFileItems);
      // Should use the provided estimateId, not the one from EstimatesApi
      expect(req.request.params.get('jobId')).toBe(customEstimateId);
      expect(req.request.method).toBe('POST');
      req.flush(true);
    });
  });

  it('should make a service call to insert/update takeoff item', () => {
    const takeoffItemUpdateRequest = {
      id: Guid.create().toString(),
      estimateId: '1',
      changeset: {
        fieldName: 'count',
        value: '3',
      },
    } as ChangeSetUpdateRequest;

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.updateTakeoffItem(takeoffItemUpdateRequest).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/Changeset/UpsertChangeset`);
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body).toEqual(takeoffItemUpdateRequest);
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush(true);
  });

  it('should make a service call to apply manual takeoff changes', () => {
    const requestBody: ManualTakeoffBatchModificationRequest = {
      jobId: 'estimate-1',
      itemsToUpsert: [],
    };
    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    service.applyTakeoffChanges(requestBody).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff/ApplyTakeoffChanges`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush(true);
  });

  it('should make a service call to get ChangeSets For Estimate', () => {
    const estimateId = '1';

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.getChangeSetsForEstimate(estimateId).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/Changeset/${estimateId}`);
    expect(request.request.method).toEqual('GET');
  });

  describe('getPsetDefinitions', () => {
    it('should make a GET request with the correct query parameters', () => {
      const mockConnectFileVersions = [
        { connectFileId: 'id1', versionId: 'v1' },
        { connectFileId: 'id2', versionId: 'v2' },
        { connectFileId: 'id3', versionId: 'v3' },
      ];
      const mockResponse = { data: 'mockData' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getPsetDefinitions(mockConnectFileVersions).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/connect3DModel/Properties?connectFileIds=id1&connectFileIds=id2&connectFileIds=id3&versionIds=v1&versionIds=v2&versionIds=v3`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse); // Respond with mock data
    });

    it('should handle an empty connectFileVersions array', () => {
      const mockConnectFileVersions: { connectFileId: string; versionId: string }[] = [];
      const mockResponse = { data: 'mockData' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getPsetDefinitions(mockConnectFileVersions).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/connect3DModel/Properties`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse); // Respond with mock data
    });

    it('should handle null versionIds by sending empty strings for legacy models', () => {
      const mockConnectFileVersions = [
        { connectFileId: 'id1', versionId: 'v1' },
        { connectFileId: 'legacy-id', versionId: null }, // Legacy model with null versionId
        { connectFileId: 'id3', versionId: 'v3' },
      ];
      const mockResponse = { data: 'mockData' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getPsetDefinitions(mockConnectFileVersions).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      // The null versionId should be sent as an empty string to maintain positional alignment
      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/connect3DModel/Properties?connectFileIds=id1&connectFileIds=legacy-id&connectFileIds=id3&versionIds=v1&versionIds=&versionIds=v3`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('getActiveProperties', () => {
    it('should make a GET request with the correct URL', () => {
      const mockEstimateId = '12345';
      const mockResponse = {
        id: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
        activeProperties: {
          pSetName: 'Product',
          propertyName: 'Product Name',
          propertyType: 5,
        },
      };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let actualResponse: any[];
      service.getActiveProperties(mockEstimateId).subscribe((response) => {
        actualResponse = response;
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/QuantityTakeoffItem/ActiveProperties/${mockEstimateId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });

    it('should return an empty array when no active properties are found', () => {
      const mockEstimateId = '12345';
      const mockResponse: any[] = [];
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let actualResponse: any[];
      service.getActiveProperties(mockEstimateId).subscribe((response) => {
        actualResponse = response;
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/QuantityTakeoffItem/ActiveProperties/${mockEstimateId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });
  });

  describe('getManualTakeoffData', () => {
    let httpTestingController: HttpTestingController;
    let quantityTakeoffURI: string;
    const estimateId = 'test-estimate-id';
    const emptyEstimateId = 'empty-estimate-id';
    let mockResponse: ConnectFileItem[];

    beforeEach(() => {
      // Common test setup
      httpTestingController = TestBed.inject(HttpTestingController);
      quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

      // Common mock response data
      mockResponse = [
        {
          id: 'item-1',
          itemDescription: "Red Maple - 30'",
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          estimateId: 'test-estimate-id',
        },
        {
          id: 'item-2',
          parentId: 'item-1',
          itemDescription: "Red Maple - 30' (1)",
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          estimateId: 'test-estimate-id',
        },
      ];
    });

    it('should retrieve manual takeoff data for the specified estimate', () => {
      // Act
      let result: ConnectFileItem[] | undefined;
      service.getManualTakeoffEntries(estimateId).subscribe((data) => {
        result = data;
      });

      // Assert
      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff/${estimateId}`);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.has('Authorization')).toBe(false);

      // Complete the request with mock response
      req.flush(mockResponse);

      // Verify the response matches what was returned
      expect(result).toEqual(mockResponse);
    });

    it('should handle API errors when retrieving manual takeoff data', () => {
      // Arrange
      const mockError = { status: 404, statusText: 'Not Found' };

      // Act
      let actualError: any;
      service.getManualTakeoffEntries(estimateId).subscribe({
        next: () => fail('Expected error but got success response'),
        error: (error) => {
          actualError = error;
        },
      });

      // Assert
      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff/${estimateId}`);
      expect(req.request.method).toBe('GET');

      // Simulate error response
      req.flush('Not found', mockError);

      // Verify error was handled
      expect(actualError).toBeDefined();
      expect(actualError.status).toBe(404);
    });
  });

  describe('deleteTakeoffEntries', () => {
    let httpTestingController: HttpTestingController;
    let quantityTakeoffURI: string;

    beforeEach(() => {
      httpTestingController = TestBed.inject(HttpTestingController);
      quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
    });

    const mockRequest = {
      estimateId: 'est-1',
      groupId: 'cust_user_est-1_DELETE_TAKEOFF_ENTRIES',
      transactionId: 'txn-abc-123',
      deletions: [
        {
          deletionType: 0,
          takeoffEntryIdentifiers: [
            { id: 'item-1', parentId: '' },
            { id: 'item-2', parentId: '' },
          ],
        },
      ],
      updatedParents: [] as ConnectFileItem[],
    };

    it('should POST to the correct endpoint', () => {
      service.deleteTakeoffEntries(mockRequest).subscribe();

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/managetakeoff/deletetakeoffentries`);
      expect(req.request.method).toBe('POST');
      req.flush(true);
    });

    it('should send the full request body as provided', () => {
      service.deleteTakeoffEntries(mockRequest).subscribe();

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/managetakeoff/deletetakeoffentries`);
      expect(req.request.body).toEqual(mockRequest);
      req.flush(true);
    });

    it('should propagate HTTP errors to the subscriber', () => {
      let actualError: any;

      service.deleteTakeoffEntries(mockRequest).subscribe({
        next: () => fail('Expected an error, not a success response'),
        error: (err) => (actualError = err),
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/managetakeoff/deletetakeoffentries`);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      expect(actualError).toBeDefined();
      expect(actualError.status).toBe(500);
    });
  });

  describe('loadMergedProperties', () => {
    const mockMergedProperty: MergePropertiesDetail = {
      id: 'mp-001',
      jobId: 'job-123',
      name: 'Combined Length',
      isActive: true,
      dataType: 'Length',
      activatedDate: '2026-01-15T00:00:00.000Z',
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

    it('should send a GET request with jobId query parameter and return merged properties', (done) => {
      const expectedProperties: MergePropertiesDetail[] = [mockMergedProperty];
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.loadMergedProperties('job-123').subscribe((result) => {
        expect(result).toEqual(expectedProperties);
        done();
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/mergedProperties?jobId=job-123`);
      expect(req.request.method).toBe('GET');
      req.flush(expectedProperties);
    });

    it('should propagate HTTP errors', (done) => {
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.loadMergedProperties('job-123').subscribe({
        next: () => fail('expected error'),
        error: (err) => {
          expect(err.status).toBe(500);
          done();
        },
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/mergedProperties?jobId=job-123`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('saveMergedProperty', () => {
    const mockMergedProperty: MergePropertiesDetail = {
      id: 'mp-001',
      jobId: 'job-123',
      name: 'Combined Length',
      isActive: true,
      dataType: 'Length',
      activatedDate: '2026-01-15T00:00:00.000Z',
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

    it('should send a POST request with the merged property as body and return the saved result', (done) => {
      const savedProperty: MergePropertiesDetail = { ...mockMergedProperty, id: 'mp-saved' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.saveMergedProperty(mockMergedProperty).subscribe((result) => {
        expect(result).toEqual(savedProperty);
        done();
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/mergedProperties`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockMergedProperty);
      req.flush(savedProperty);
    });

    it('should propagate HTTP errors', (done) => {
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.saveMergedProperty(mockMergedProperty).subscribe({
        next: () => fail('expected error'),
        error: (err) => {
          expect(err.status).toBe(400);
          done();
        },
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/mergedProperties`);
      req.flush('Bad Request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('mergeTakeoffItems', () => {
    let httpTestingController: HttpTestingController;
    let quantityTakeoffURI: string;

    beforeEach(() => {
      httpTestingController = TestBed.inject(HttpTestingController);
      quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
    });

    afterEach(() => {
      httpTestingController.verify();
    });

    it('should make a POST request to MergedTakeoffItem/merge with the request body', () => {
      const request = {
        estimateId: 'est-1',
        description: 'Merged Item',
        itemType: 'wall',
        claimedElements: [{ elementId: 'element-a', jobModelId: 'model-1' }],
      };
      const mockResponse = { id: 'merged-1', estimateId: 'est-1' };

      let actualResponse: any;
      service.mergeTakeoffItems(request).subscribe((response) => (actualResponse = response));

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/MergedTakeoffItem/merge`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });
  });

  describe('getMergedItems', () => {
    let httpTestingController: HttpTestingController;
    let quantityTakeoffURI: string;

    beforeEach(() => {
      httpTestingController = TestBed.inject(HttpTestingController);
      quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
    });

    afterEach(() => {
      httpTestingController.verify();
    });

    it('should make a GET request to MergedTakeoffItem/{estimateId}', () => {
      const estimateId = 'est-1';
      const mockResponse = [{ id: 'merged-1', estimateId }];

      let actualResponse: any;
      service.getMergedItems(estimateId).subscribe((response) => (actualResponse = response));

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/MergedTakeoffItem/${estimateId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });

    it('should encode the estimateId path segment', () => {
      const estimateId = 'est/1 space';
      const mockResponse: any[] = [];

      service.getMergedItems(estimateId).subscribe();

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/MergedTakeoffItem/${encodeURIComponent(estimateId)}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });
});
