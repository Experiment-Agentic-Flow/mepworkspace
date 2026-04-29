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

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: WorkBreakdownStructuresConfig, useFactory: () => config }]
    })
  );

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: WbsService = TestBed.inject(WbsService);
      expect(service).toBeTruthy();
    });
  });

  describe('getWbsItems', () => {
    it('should check getWbsItems', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const wbses = [wbs('1','','','','1','','','','',new Date(),'',''), wbs('2', 'code', 'name','','1','','','','',new Date(),'','')];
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
    it('should batchAdd', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const wbsItem1 = new WbsItemDto();
      const wbsItem2 = new WbsItemDto();

      let results = [];
      service.batchAdd([wbsItem1, wbsItem2]).subscribe(result => {
        results = results.concat(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/batchadd`);
      testRequest.flush([wbsItem1, wbsItem2]);

      expect(results.length).toBe(2);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/batchadd`);
    });
  });

  describe('getAllWbsEstimateIntersects', () => {
    it('should getAllWbsEstimateIntersects', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const dto = new WbsEstimateIntersectDto();
      dto.estimateId = '1';

      const results = [];
      service.getAllWbsEstimateIntersects(dto.estimateId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}`);
      testRequest.flush([dto]);

      expect(results.length).toBe(1);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}`);
    });
  });

  describe('getWbsEstimateIntersects', () => {
    it('should getWbsEstimateIntersects', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const dto = new WbsEstimateIntersectDto();
      dto.estimateId = '1';
      dto.wbsTypeId = '2';

      const results = [];
      service.getWbsEstimateIntersects(dto.estimateId, dto.wbsTypeId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}/${dto.wbsTypeId}`);
      testRequest.flush([dto]);

      expect(results.length).toBe(1);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}/${dto.wbsTypeId}`);
    });
  });

  describe('addOrUpdateWbsEstimateIntersects', () => {
    it('should addOrUpdateWbsEstimateIntersects', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const toSend = new WbsEstimateIntersectDto();
      const results = [];
      service.addOrUpdateWbsEstimateIntersects([toSend]).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/addweis`);
      testRequest.flush([toSend]);

      expect(results.length).toBe(1);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/addweis`);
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
    it('should deletWbsEstimateIntersect', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.deleteWbsEstimateIntersects([new WbsEstimateIntersectDto()]).subscribe(() => true);
      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/deleteweis`);
      testRequest.flush(true);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/deleteweis`);
    });
  });

  describe('deleteIntersectsByEstimate', () => {
    it('should deleteIntersectsByEstimate', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.deleteIntersectsByEstimate('1').subscribe(() => true);
      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/deleteweis_estimate/1`);
      testRequest.flush(true);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/deleteweis_estimate/1`);
    });
  });

  describe('restoreIntersectsByEstimate', () => {
    it('should restoreIntersectsByEstimate', () => {
      const service: WbsService = TestBed.inject(WbsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const toSend = new WbsEstimateIntersectDto();
      toSend.estimateId = '1';

      const results = [];
      service.restoreIntersectsByEstimate(toSend.estimateId).subscribe(result => {
        results.push(result);
      });
      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/restoreweis_estimate/${toSend.estimateId}`);
      testRequest.flush([toSend]);

      expect(results.length).toBe(1);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/restoreweis_estimate/${toSend.estimateId}`);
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
