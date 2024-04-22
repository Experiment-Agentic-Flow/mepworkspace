import { fakeAsync, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WbsService } from './wbs.service';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CONNECT_ECOM_URI, ORGANIZER_URI, WBS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/wbs/tokens';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsFilter } from '../models/wbsFilter';
import { of } from 'rxjs';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsTreeToCreate } from '../models/wbsTreeToCreate';

describe('WbsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WbsService,
        { provide: WBS_REFERENCE_DATA_BASE_URI, useFactory: () => 'http://wbsConfig.service' },
        { provide: ORGANIZER_URI, useFactory: () => 'https://org-test.uri.com/v1' },
        { provide: CONNECT_ECOM_URI, useFactory: () => 'https://ecom.connect.test.com' },
      ]
    })
  );

  it('should be created', () => {
    const service: WbsService = TestBed.inject(WbsService);
    expect(service).toBeTruthy();
  });

  it('should emit the wbs reference data when successfully fetched from API endpoint', fakeAsync(() => {
    const wbsDataReferenceURI = 'http://wbsConfig.service';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const wbsReferenceDataResponse: WbsReferenceData[] = [
      <any>{
        forestId: 'testForestId',
        id: 'testId',
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        treeId: 'testTreeId',
        treeName: 'testTreeName'
      }
    ];

    let wbsResponse = [];
    subject.loadReferenceData().subscribe(response => wbsResponse.push(response));

    const req = httpTestingController.expectOne(wbsDataReferenceURI + '/referencedata');
    req.flush(wbsReferenceDataResponse);

    expect(wbsResponse[0]).toBeDefined();
    expect(wbsResponse[0]).toEqual(wbsReferenceDataResponse);
    expect(req.request.method).toEqual('GET');
  }));

  it('should emit the wbs estimate trees when successfully fetched from API endpoint', fakeAsync(() => {
    const wbsDataReferenceURI = 'http://wbsConfig.service';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const wbsFilter = <WbsFilter>{
      industry: DiscriminatorIndustry.Electrical,
      region: 'US',
      customerForestId: 'customertest',
      estimateId: 'estimate1' };

    const wbsEstimateDataResponse: WorkBreakdownTree[] = [
      <any>{
        id: 'testId',
        name: 'testTreeName'
      }
    ];

    let treeResponse = [];
    subject.createEstimateWbs(wbsFilter).subscribe(response => treeResponse.push(response));

    const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/estimatewbs`);
    req.flush(wbsEstimateDataResponse);

    expect(treeResponse[0]).toBeDefined();
    expect(treeResponse[0]).toEqual(wbsEstimateDataResponse);
    expect(req.request.method).toEqual('POST');
    expect(req.request.body).toEqual(wbsFilter);
  }));

  it('should emit the wbs tags when successfully fetched from API endpoint', fakeAsync(() => {
    const wbsDataReferenceURI = 'http://wbsConfig.service';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const tagsToUpdate: WbsNode[] = [
        <any> {
          id: 'nodeId',
          nodeName: 'wbs1',
          treeId: 'treeId',
          forestId: 'forestId',
          deleted: true,
          isDefaultNodeCopy: false
        }
      ];
    const forestId = 'forestId';
    const treeId = 'treeId';
    const wbsTagsResponse: WbsNode[] = [
      <WbsNode>{
        id: 'nodeId',
          treeId: 'treeId',
          forestId: 'forestId',
          nodeName: 'wbs1',
          deleted: true,
          isDefaultNodeCopy: false
      }
    ];

    let tagsResponse = [];
    subject.updateWbsTags(tagsToUpdate, forestId, treeId).subscribe(response => tagsResponse.push(response));

    const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/updatetags`);
    req.flush(wbsTagsResponse);

    expect(tagsResponse[0]).toBeDefined();
    expect(tagsResponse[0]).toEqual(wbsTagsResponse);
    expect(req.request.method).toEqual('POST');
  }));

  it('should load the wbs trees when successfully fetched from API endpoint', fakeAsync(() => {
    const wbsDataReferenceURI = 'http://wbsConfig.service';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const forestId = 'testForestId';
    const wbsTreesResponse: WbsTreeResponse[] = [
      <WbsTreeResponse>{
        forestId: forestId,
        industry: DiscriminatorIndustry.Electrical,
        id: 'treeId1',
        name: 'tree1'
      },
      <WbsTreeResponse>{
        forestId: forestId,
        industry: DiscriminatorIndustry.Electrical,
        id: 'treeId2',
        name: 'tree2'
      }
    ];

    let treeResponse = [];
    subject.listTrees(forestId).subscribe(response => treeResponse.push(response));

    const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/listtrees/${forestId}`);
    req.flush(wbsTreesResponse);

    expect(treeResponse[0]).toBeDefined();
    expect(treeResponse[0]).toEqual(wbsTreesResponse);
    expect(req.request.method).toEqual('GET');
  }));

  describe('loadTags', () => {
    it('should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when the user does not have access to list the nodes for the specified tree', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const deletedTags = true;

      const refreshActivationsSpy = spyOn(subject, 'refreshConnectActivations').and.returnValue(of(<any>{}));
      const refreshCacheSpy = spyOn(subject, 'refreshClaimsCache').and.returnValue(of(<any>{}));

      let errors = [];
      subject.loadTags(forestId, treeId, deletedTags).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/loadtags/${forestId}/${treeId}/${deletedTags}`);
      const message = 'Server Error';
      const code = 403;
      req.flush(null, { status: code, statusText: `${message}` });

      expect(errors[0]).not.toBeUndefined();
      expect(errors[0]).toEqual(<any>{ retry: true });
      expect(refreshActivationsSpy).toHaveBeenCalledTimes(1);
      expect(refreshCacheSpy).toHaveBeenCalledTimes(1);
    });

    it('should rethrow error in case the error does not have the 403 status code', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const deletedTags = true;

      const refreshActivationsSpy = spyOn(subject, 'refreshConnectActivations').and.returnValue(of(<any>{}));
      const refreshCacheSpy = spyOn(subject, 'refreshClaimsCache').and.returnValue(of(<any>{}));

      let errors = [];
      subject.loadTags(forestId, treeId, deletedTags).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/loadtags/${forestId}/${treeId}/${deletedTags}`);
      const message = 'Internal Server Error';
      const code = 500;
      req.flush(null, { status: code, statusText: `${message}` });

      expect(errors[0]).not.toBeUndefined();
      expect(refreshActivationsSpy).not.toHaveBeenCalled();
      expect(refreshCacheSpy).not.toHaveBeenCalled();
    });

    it('should load the wbs tags when successfully fetched from API endpoint', fakeAsync(() => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const deletedTags = true;
      const wbsTagsResponse: WbsNode[] = [
        <WbsNode>{
          id: 'testId',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testTagName',
          deleted: true
        },
        <WbsNode>{
          id: 'testId',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testTagName1',
          deleted: false
        }
      ];

      let tagsResponse = [];
      subject.loadTags(forestId, treeId, deletedTags).subscribe(response => tagsResponse.push(response));

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/loadtags/${forestId}/${treeId}/${deletedTags}`);
      req.flush(wbsTagsResponse);

      expect(tagsResponse[0]).toBeDefined();
      expect(tagsResponse[0]).toEqual(wbsTagsResponse);
      expect(req.request.method).toEqual('GET');
    }));
  });

  describe('createTrees', () => {
    it('should emit the wbs trees when successfully fetched from API endpoint', fakeAsync(() => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'forestId';
      const treeId = 'treeId';
      const treesToCreate: WbsTreeToCreate[] = [
        <WbsTreeToCreate>{
          forestId: forestId,
          id: treeId,
          treeName: 'treeName'
        }
      ];
      const expectedTrees: WbsTreeResponse[] = [
        <any>{
          forestId: forestId,
          id: treeId,
          treeName: 'treeName'
        }
      ];

      let treesResponse = [];
      subject.createTrees(forestId, treesToCreate).subscribe(response => treesResponse.push(response));

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/createtrees`);
      req.flush(expectedTrees);

      expect(treesResponse[0]).toBeDefined();
      expect(treesResponse[0]).toEqual(expectedTrees);
      expect(req.request.method).toEqual('POST');
    }));

    it('createTrees should rethrow error in case the error does not have the 409 status code', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const treeId = 'testTreeId';

      const treesToCreate: WbsTreeToCreate[] = [
        <WbsTreeToCreate>{
          forestId: forestId,
          id: treeId,
          treeName: 'treeName'
        }
      ];

      const refreshActivationsSpy = spyOn(subject, 'refreshConnectActivations').and.returnValue(of(<any>{}));
      const refreshCacheSpy = spyOn(subject, 'refreshClaimsCache').and.returnValue(of(<any>{}));

      let errors = [];
      subject.createTrees(forestId, treesToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/createtrees`);
      const message = 'Internal Server Error';
      const code = 500;
      req.flush(null, { status: code, statusText: `${message}` });

      expect(errors[0]).not.toBeUndefined();
      expect(refreshActivationsSpy).not.toHaveBeenCalled();
      expect(refreshCacheSpy).not.toHaveBeenCalled();
    });

    it('createTrees should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when the user does not have access to list the trees', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const treeId = 'testTreeId';

      const refreshActivationsSpy = spyOn(subject, 'refreshConnectActivations').and.returnValue(of(<any>{}));
      const refreshCacheSpy = spyOn(subject, 'refreshClaimsCache').and.returnValue(of(<any>{}));

      const treesToCreate: WbsTreeToCreate[] = [
        <WbsTreeToCreate>{
          forestId: forestId,
          id: treeId,
          treeName: 'treeName'
        }
      ];

      let errors = [];
      subject.createTrees(forestId, treesToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/createtrees`);
      const message = 'Server Error';
      const code = 409;
      req.flush(null, { status: code, statusText: `${message}` });

      expect(errors[0]).not.toBeUndefined();
      expect(errors[0]).toEqual(<any>{ retry: true });
      expect(refreshActivationsSpy).toHaveBeenCalledTimes(1);
      expect(refreshCacheSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createForest', () => {
    it('should emit the tree created in forest when successfully fetched from API endpoint', fakeAsync(() => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'forestId';
      const treeId = 'treeId';
      const treeToCreate: WbsTreeToCreate = {
        forestId: forestId,
        id: treeId,
        treeName: 'treeName'
      };

      const expectedTree: WbsTreeResponse = <any>{
        forestId: forestId,
        id: treeId,
        treeName: 'treeName'
      };

      let treeResponse = [];
      subject.createForest(treeToCreate).subscribe(response => treeResponse.push(response));

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/createforest`);
      req.flush(expectedTree);

      expect(treeResponse[0]).toBeDefined();
      expect(treeResponse[0]).toEqual(expectedTree);
      expect(req.request.method).toEqual('POST');
    }));

    it('should rethrow error in case the error does not have the 409 status code', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const treeId = 'testTreeId';

      const treeToCreate: WbsTreeToCreate = {
        forestId: forestId,
        id: treeId,
        treeName: 'treeName'
      };

      const refreshActivationsSpy = spyOn(subject, 'refreshConnectActivations').and.returnValue(of(<any>{}));
      const refreshCacheSpy = spyOn(subject, 'refreshClaimsCache').and.returnValue(of(<any>{}));

      let errors = [];
      subject.createForest(treeToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/createforest`);
      const message = 'Internal Server Error';
      const code = 500;
      req.flush(null, { status: code, statusText: `${message}` });

      expect(errors[0]).not.toBeUndefined();
      expect(refreshActivationsSpy).not.toHaveBeenCalled();
      expect(refreshCacheSpy).not.toHaveBeenCalled();
    });

    it('should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when the user does not have access to the tree', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const treeId = 'testTreeId';

      const refreshActivationsSpy = spyOn(subject, 'refreshConnectActivations').and.returnValue(of(<any>{}));
      const refreshCacheSpy = spyOn(subject, 'refreshClaimsCache').and.returnValue(of(<any>{}));

      const treeToCreate: WbsTreeToCreate = {
        forestId: forestId,
        id: treeId,
        treeName: 'treeName'
      };

      let errors = [];
      subject.createForest(treeToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/createforest`);
      const message = 'Server Error';
      const code = 409;
      req.flush(null, { status: code, statusText: `${message}` });

      expect(errors[0]).not.toBeUndefined();
      expect(errors[0]).toEqual(<any>{ retry: true });
      expect(refreshActivationsSpy).toHaveBeenCalledTimes(1);
      expect(refreshCacheSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('refreshClaimsCache should make a GET request to refresh claims cache', () => {
    const subject: WbsService = TestBed.inject(WbsService);
    subject.refreshClaimsCache().subscribe();

    const organizerURI = TestBed.inject(ORGANIZER_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const requestCache = httpTestingController.expectOne(`${organizerURI}/me?refresh=true`);
    expect(requestCache.request.method).toEqual('GET');
  });

  it('refreshConnectActivations should make a GET request to get user activations', () => {
    const subject: WbsService = TestBed.inject(WbsService);
    subject.refreshConnectActivations().subscribe();

    const connectEcomURI = TestBed.inject(CONNECT_ECOM_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const requestActivations = httpTestingController.expectOne(`${connectEcomURI}/activations?refresh=true`);
    expect(requestActivations.request.method).toEqual('GET');
  });
});
