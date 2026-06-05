import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { WbsService } from './wbs.service';
import { WbsItemDto} from '../models/dto/wbsitem';
import { WbsEstimateIntersectDto } from "../models/dto/wbs-estimate-intersect";
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';

const config: WorkBreakdownStructuresConfig = <any>{ wbsURI: 'https://dev-wbsTest' };

describe('WbsService', () => {
  let service: WbsService;
  let httpTestingController: HttpTestingController;

  const wbs = (
    id: string,
    code: string = '',
    name: string = '',
    libraryId: string = '',
    quantity: string = '',
    unit: string = '',
    keyQuantityType: string = '',
    parentWorkBreakDownId: string = '',
    workBreakDownTypeId: string = '',
    lastModified: Date = undefined,
    lastModifiedBy: string = '',
    rootWorkBreakDownTypeId: string
  ): WbsItemDto => ({
    id,
    code: code || `code-${id}`,
    name: name || `name-${id}`,
    unit: unit || `unit-${id}`,
    keyQuantityType: keyQuantityType || `keyqtytype-${id}`,
    libraryId,
    parentWorkBreakDownId,
    workBreakDownTypeId,
    lastModified,
    lastModifiedBy,
    rootWorkBreakDownTypeId
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: WorkBreakdownStructuresConfig, useFactory: () => config }]
    });
    service = TestBed.inject(WbsService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getWbsItems', () => {
    it('should return all wbs items when called', () => {
      const wbses = [wbs('1','','','','1','','','','',new Date(),'',''), wbs('2', 'code', 'name','','1','','','','',new Date(),'','')];

      const results = [];
      service.getWbsItems().subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/`);
      testRequest.flush(wbses);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].code).toBe('code-1');
      expect(results[0][0].name).toBe('name-1');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].code).toBe('code');
      expect(results[0][1].name).toBe('name');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/`);
    });
  });

  describe('batchAdd', () => {
    it('should post wbs items and return added items when given a list of wbs items', () => {
      const wbsItem1 = Object.assign(new WbsItemDto(), { id: 'item-1', code: 'C1', name: 'Item 1' });
      const wbsItem2 = Object.assign(new WbsItemDto(), { id: 'item-2', code: 'C2', name: 'Item 2' });

      let results = [];
      service.batchAdd([wbsItem1, wbsItem2]).subscribe(result => {
        results = results.concat(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/batchadd`);
      testRequest.flush([wbsItem1, wbsItem2]);

      expect(results.length).toBe(2);
      expect(results[0]).toEqual(wbsItem1);
      expect(results[1]).toEqual(wbsItem2);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/batchadd`);
      expect(testRequest.request.body).toEqual([wbsItem1, wbsItem2]);
    });
  });

  describe('getAllWbsEstimateIntersects', () => {
    it('should return all intersects for a given estimate id when called', () => {
      const dto = Object.assign(new WbsEstimateIntersectDto(), { estimateId: '1', wbsTypeId: 'type-1' });

      const results = [];
      service.getAllWbsEstimateIntersects(dto.estimateId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}`);
      testRequest.flush([dto]);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(1);
      expect(results[0][0].estimateId).toBe('1');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}`);
    });
  });

  describe('getWbsEstimateIntersects', () => {
    it('should return intersects for a given estimate id and wbs type id when called', () => {
      const dto = Object.assign(new WbsEstimateIntersectDto(), { estimateId: '1', wbsTypeId: '2' });

      const results = [];
      service.getWbsEstimateIntersects(dto.estimateId, dto.wbsTypeId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}/${dto.wbsTypeId}`);
      testRequest.flush([dto]);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(1);
      expect(results[0][0].estimateId).toBe('1');
      expect(results[0][0].wbsTypeId).toBe('2');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}/${dto.wbsTypeId}`);
    });
  });

  describe('addOrUpdateWbsEstimateIntersects', () => {
    it('should post intersect records and return updated intersects when given a list of intersects', () => {
      const toSend = Object.assign(new WbsEstimateIntersectDto(), { estimateId: 'est-1', wbsTypeId: 'type-1' });

      const results = [];
      service.addOrUpdateWbsEstimateIntersects([toSend]).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/addweis`);
      testRequest.flush([toSend]);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(1);
      expect(results[0][0].estimateId).toBe('est-1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/addweis`);
      expect(testRequest.request.body).toEqual([toSend]);
    });
  });

  // it('should updateWbsEstimateIntersect', () => {
  //   const service: WbsService = TestBed.inject(WbsService);
  //   const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

  //   const toSend = new WbsEstimateIntersectDto();
  //   const results = [];
  //   service.addOrUpdateWbsEstimateIntersects([toSend]).subscribe(result => {
  //     results.push(result);
  //   });
  //   const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/addweis`);
  //   testRequest.flush([toSend]);

  //   expect(results.length).toBe(1);
  //   expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/addweis`);
  // });

  describe('deleteWbsEstimateIntersects', () => {
    it('should post intersect records for deletion and return true when deletion succeeds', () => {
      const toDelete = Object.assign(new WbsEstimateIntersectDto(), { estimateId: 'est-1', wbsTypeId: 'type-1' });

      let deleteResult: boolean;
      service.deleteWbsEstimateIntersects([toDelete]).subscribe(result => {
        deleteResult = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/deleteweis`);
      testRequest.flush(true);

      expect(deleteResult).toBe(true);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/deleteweis`);
      expect(testRequest.request.body).toEqual([toDelete]);
    });
  });

  describe('deleteIntersectsByEstimate', () => {
    it('should send a GET request for the given estimate id and return true when deletion succeeds', () => {
      const estimateId = 'est-42';

      let deleteResult: boolean;
      service.deleteIntersectsByEstimate(estimateId).subscribe(result => {
        deleteResult = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/deleteweis_estimate/${estimateId}`);
      testRequest.flush(true);

      expect(deleteResult).toBe(true);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/deleteweis_estimate/${estimateId}`);
    });
  });

  describe('restoreIntersectsByEstimate', () => {
    it('should send a GET request and return restored intersects when given an estimate id', () => {
      const estimateId = 'est-1';
      const restored = Object.assign(new WbsEstimateIntersectDto(), { estimateId, wbsTypeId: 'type-1' });

      const results = [];
      service.restoreIntersectsByEstimate(estimateId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/restoreweis_estimate/${estimateId}`);
      testRequest.flush([restored]);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(1);
      expect(results[0][0].estimateId).toBe(estimateId);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/restoreweis_estimate/${estimateId}`);
    });
  });
});

// Helper class to provide consistent service stub/mock across unit tests
export class WbsServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: WbsService, useFactory: () => new WbsServiceStub() }
  }

  batchAdd(items: object[]) {
    return of([])
  }
  getWbsItems() {
    return of([])
  }
  getAllWbsEstimateIntersects(estimateId: string) {
    return of([])
  }
  getWbsEstimateIntersects(estimateId: string, wbsTypeId: string) {
    return of([])
  }
  addOrUpdateWbsEstimateIntersects(items: object[]) {
    return of([])
  }
  deleteWbsEstimateIntersects(items: object[]) {
    return of([])
  }
  deleteIntersectsByEstimate(estimateId: string) {
    return of([])
  }
  restoreIntersectsByEstimate(estimateId: string) {
    return of([])
  }
}
