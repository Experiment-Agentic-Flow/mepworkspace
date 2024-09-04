import { fakeAsync, TestBed, tick } from '@angular/core/testing';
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
import { OrganizerClient } from './organizer.client';
import * as TC from 'trimble-connect-sdk';

describe('WbsService', () => {
  let organizerClient: OrganizerClient;

  beforeEach(() => {
    organizerClient = <any>{
      listTrees() {},
      config: {
        credentials: {
          token: '12345',
        },
      } as TC.Configuration,
    }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WbsService,
        { provide: WBS_REFERENCE_DATA_BASE_URI, useFactory: () => 'http://wbsConfig.service' },
        { provide: ORGANIZER_URI, useFactory: () => 'https://org-test.uri.com/v1' },
        { provide: CONNECT_ECOM_URI, useFactory: () => 'https://ecom.connect.test.com' },
        { provide: OrganizerClient, useValue: organizerClient }
      ]
    })
  });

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

    const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/tags`);
    req.flush(wbsTagsResponse);

    expect(tagsResponse[0]).toBeDefined();
    expect(tagsResponse[0]).toEqual(wbsTagsResponse);
    expect(req.request.method).toEqual('POST');
  }));

  it('should load the wbs categories when successfully fetched from API endpoint', fakeAsync(() => {
    const wbsDataReferenceURI = 'http://wbsConfig.service';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const forestId = 'testForestId';
    const wbsCategoriesResponse: WbsTreeResponse[] = [
      <WbsTreeResponse>{
        forestId: forestId,
        industry: DiscriminatorIndustry.Electrical,
        id: 'categoryId1',
        name: 'category1'
      },
      <WbsTreeResponse>{
        forestId: forestId,
        industry: DiscriminatorIndustry.Electrical,
        id: 'categoryId2',
        name: 'category2'
      }
    ];

    let categoryResponse = [];
    subject.listCategories(forestId).subscribe(response => categoryResponse.push(response));

    const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/categories/${forestId}`);
    req.flush(wbsCategoriesResponse);

    expect(categoryResponse[0]).toBeDefined();
    expect(categoryResponse[0]).toEqual(wbsCategoriesResponse);
    expect(req.request.method).toEqual('GET');
  }));

  it('should load the category when successfully fetched from API endpoint', fakeAsync(() => {
    const wbsDataReferenceURI = 'http://wbsConfig.service';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: WbsService = TestBed.inject(WbsService);

    const treeId = 'treeId';
    const forestId = 'testForestId';
    const wbsCategoryResponse: WbsTreeResponse =
      <WbsTreeResponse>{
        forestId: forestId,
        industry: DiscriminatorIndustry.Electrical,
        id: 'categoryId1',
        name: 'category1'
      };

    let categoryResponse = [];
    subject.getCategory(treeId, forestId).subscribe(response => categoryResponse.push(response));

    const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/category/${treeId}/${forestId}`);
    req.flush(wbsCategoryResponse);

    expect(categoryResponse[0]).toBeDefined();
    expect(categoryResponse[0]).toEqual(wbsCategoryResponse);
    expect(req.request.method).toEqual('GET');
  }));

  describe('loadTags', () => {
    it('should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when the user does not have access to list the tags for the specified category', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const categoryId = 'testCategoryId';
      const deletedTags = true;

      const refreshActivationsSpy = jest.spyOn(subject, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
      const refreshCacheSpy = jest.spyOn(subject, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

      let errors = [];
      subject.loadTags(forestId, categoryId, deletedTags).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/tags/${forestId}/${categoryId}/${deletedTags}`);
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
      const categoryId = 'testCategoryId';
      const deletedTags = true;

      const refreshActivationsSpy = jest.spyOn(subject, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
      const refreshCacheSpy = jest.spyOn(subject, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

      let errors = [];
      subject.loadTags(forestId, categoryId, deletedTags).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/tags/${forestId}/${categoryId}/${deletedTags}`);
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
      const categoryId = 'testCategoryId';
      const deletedTags = true;
      const wbsTagsResponse: WbsNode[] = [
        <WbsNode>{
          id: 'testId',
          forestId: forestId,
          treeId: categoryId,
          nodeName: 'testTagName',
          deleted: true
        },
        <WbsNode>{
          id: 'testId',
          forestId: forestId,
          treeId: categoryId,
          nodeName: 'testTagName1',
          deleted: false
        }
      ];

      let tagsResponse = [];
      subject.loadTags(forestId, categoryId, deletedTags).subscribe(response => tagsResponse.push(response));

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/tags/${forestId}/${categoryId}/${deletedTags}`);
      req.flush(wbsTagsResponse);

      expect(tagsResponse[0]).toBeDefined();
      expect(tagsResponse[0]).toEqual(wbsTagsResponse);
      expect(req.request.method).toEqual('GET');
    }));
  });

  describe('createCategories', () => {
    it('should emit the wbs categories when successfully fetched from API endpoint', fakeAsync(() => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'forestId';
      const categoryId = 'categoryId';
      const categoriesToCreate: WbsTreeToCreate[] = [
        <WbsTreeToCreate>{
          forestId: forestId,
          id: categoryId,
          name: 'categoryName',
          accountPolicyClaim: 'customerId'
        }
      ];
      const expectedCategories: WbsTreeResponse[] = [
        <any>{
          forestId: forestId,
          id: categoryId,
          treeName: 'treeName'
        }
      ];

      let categoriesResponse = [];
      subject.createCategories(categoriesToCreate).subscribe(response => categoriesResponse.push(response));

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/categories`);
      req.flush(expectedCategories);

      expect(categoriesResponse[0]).toBeDefined();
      expect(categoriesResponse[0]).toEqual(expectedCategories);
      expect(req.request.method).toEqual('POST');
    }));

    it('createCategories should rethrow error in case the error does not have the 409 status code', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const categoryId = 'testCategoryId';

      const categoriesToCreate: WbsTreeToCreate[] = [
        <WbsTreeToCreate>{
          forestId: forestId,
          id: categoryId,
          name: 'categoryName',
          accountPolicyClaim: 'customerId'
        }
      ];

      const refreshActivationsSpy = jest.spyOn(subject, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
      const refreshCacheSpy = jest.spyOn(subject, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

      let errors = [];
      subject.createCategories(categoriesToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/categories`);
      const message = 'Internal Server Error';
      const code = 500;
      req.flush(null, { status: code, statusText: `${message}` });

      expect(errors[0]).not.toBeUndefined();
      expect(refreshActivationsSpy).not.toHaveBeenCalled();
      expect(refreshCacheSpy).not.toHaveBeenCalled();
    });

    it('createCategories should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when the user does not have access to list the categories', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const categoryId = 'testCategoryId';

      const refreshActivationsSpy = jest.spyOn(subject, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
      const refreshCacheSpy = jest.spyOn(subject, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

      const categoriesToCreate: WbsTreeToCreate[] = [
        <WbsTreeToCreate>{
          forestId: forestId,
          id: categoryId,
          name: 'categoryName',
          accountPolicyClaim: 'customerId'
        }
      ];

      let errors = [];
      subject.createCategories(categoriesToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/categories`);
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
    it('should emit the category created in forest when successfully fetched from API endpoint', fakeAsync(() => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'forestId';
      const categoryId = 'categoryId';
      const categoryToCreate: WbsTreeToCreate = {
        forestId: forestId,
        id: categoryId,
        name: 'categoryName',
        accountPolicyClaim: 'customerId'
      };

      const expectedCategory: WbsTreeResponse = <any>{
        forestId: forestId,
        id: categoryId,
        treeName: 'categoryName'
      };

      let categoryResponse = [];
      subject.createForest(categoryToCreate).subscribe(response => categoryResponse.push(response));

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/forest`);
      req.flush(expectedCategory);

      expect(categoryResponse[0]).toBeDefined();
      expect(categoryResponse[0]).toEqual(expectedCategory);
      expect(req.request.method).toEqual('POST');
    }));

    it('should rethrow error in case the error does not have the 409 status code', () => {
      const wbsDataReferenceURI = 'http://wbsConfig.service';
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: WbsService = TestBed.inject(WbsService);

      const forestId = 'testForestId';
      const categoryId = 'testCategoryId';

      const categoryToCreate: WbsTreeToCreate = {
        forestId: forestId,
        id: categoryId,
        name: 'categoryName',
        accountPolicyClaim: 'customerId'
      };

      const refreshActivationsSpy = jest.spyOn(subject, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
      const refreshCacheSpy = jest.spyOn(subject, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

      let errors = [];
      subject.createForest(categoryToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/forest`);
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
      const categoryId = 'testCategoryId';

      const refreshActivationsSpy = jest.spyOn(subject, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
      const refreshCacheSpy = jest.spyOn(subject, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

      const categoryToCreate: WbsTreeToCreate = {
        forestId: forestId,
        id: categoryId,
        name: 'categoryName',
        accountPolicyClaim: 'customerId'
      };

      let errors = [];
      subject.createForest(categoryToCreate).subscribe({
        error: (result) => {
          errors.push(result);
        }
      });

      const req = httpTestingController.expectOne(`${wbsDataReferenceURI}/wbs/forest`);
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

  it('listTrees should return a list of trees that belongs to given forest id', fakeAsync(() => {
    const service: WbsService = TestBed.inject(WbsService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';

    const expectedServiceResponse: TC.ServiceResponse<TC.ListTreesResponse> = <any>{
      data: {
        forestId: `testForest`,
        name: 'treeName',
      },
      response: {},
      metadata: { metaProp: 'metaPropValue' },
    };
    const orgClientSpy = jest.spyOn(orgClient, 'listTrees').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.listTrees(forestId).subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId);
  }));
});
