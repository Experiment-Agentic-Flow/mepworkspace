import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/ecui/utils-common-model';
import {
  EstimateStatus,
  LaborUnits,
  MeasurementSystem,
  PhysicalDrawing,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { of } from 'rxjs';
import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { CreateMEPEstimateDto } from '../models/dto/create-mep-estimate-dto';
import { EstimateService } from './estimate.service';

const estimateURI = 'https://dev-estimateDataTest';

describe(EstimateService.name, () => {
  let service: EstimateService;
  let httpTestingController: HttpTestingController;

  const estimate = (
    id: string,
    name: string = '',
    estimatorName: string = '',
    createdDate: Date = undefined,
    modifiedDate: Date = undefined,
    customPayload: string = '',
    isDeleted: boolean = true,
    projectId: string,
    // shared estimate models
    estimateid: string, // the end user creates this value, it's for their use only and it's not to be confused with an identifier
    dueDate: Date,
    measurementSystem: MeasurementSystem,
    laborUnits: LaborUnits,
    availableLaborUnits: LaborUnits[],
    priceUpdateAvailable: boolean,
    datePriceUpdateAvailable: Date,
    physicalDrawings: PhysicalDrawing[],
    currency: Currency,
    mcaaLaborChosen: boolean,
    region: Region,
    industry: Industry,
    status: EstimateStatus,
    contentLanguage: string,
    isModelBased: boolean,
    projectName: string,
    firstDrawingThumbUri?: string,
    version?: number,
    subJobs?: SubJob[]
  ): MEPEstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted,
    projectId,
    estimateid,
    dueDate,
    measurementSystem,
    laborUnits,
    availableLaborUnits,
    priceUpdateAvailable,
    datePriceUpdateAvailable,
    physicalDrawings,
    currency,
    mcaaLaborChosen,
    region,
    industry,
    status,
    contentLanguage,
    isModelBased,
    projectName,
    firstDrawingThumbUri,
    version,
    subJobs,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: ESTIMATE_DATA_BASE_URI, useFactory: () => estimateURI }],
    });
    service = TestBed.inject(EstimateService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('constructor', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('get', () => {
    it('should return list of estimates when get is called and languageId is not set', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

      const results = [];
      const estimates = [
        estimate(
          '1',
          'test',
          'ABC',
          new Date(),
          new Date(),
          'something',
          false,
          '1',
          '1',
          new Date(),
          null,
          null,
          [],
          false,
          new Date(),
          [],
          null,
          false,
          null,
          null,
          null,
          '',
          false,
          'projectName',
          '',
          1,
          []
        ),
        estimate(
          '2',
          'test 1',
          'XYZ',
          new Date(),
          new Date(),
          'something',
          false,
          '2',
          '1',
          new Date(),
          null,
          null,
          [],
          false,
          new Date(),
          [],
          null,
          false,
          null,
          null,
          null,
          '',
          false,
          'projectName',
          '',
          1,
          []
        ),
      ];
      service.get().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate/list`);
      testRequest.flush(estimates);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].name).toBe('test');
      expect(results[0][0].estimatorName).toBe('ABC');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].name).toBe('test 1');
      expect(results[0][1].estimatorName).toBe('XYZ');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${estimateURI}/estimate/list`);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
    });
  });

  describe('getById', () => {
    it('should return estimate by id when getById is called with id and languageId is not set', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

      const results = [];
      const est = estimate(
        '1',
        'test',
        'ABC',
        new Date(),
        new Date(),
        'something',
        false,
        '1',
        '1',
        new Date(),
        null,
        null,
        [],
        false,
        new Date(),
        [],
        null,
        false,
        null,
        null,
        null,
        '',
        false,
        'projectName',
        '',
        1,
        []
      );
      service.getById('1').subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate/1`);
      testRequest.flush(est);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('test');
      expect(results[0].estimatorName).toBe('ABC');
      expect(results[0].projectId).toBe('1');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${estimateURI}/estimate/1`);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
    });
  });

  describe('add', () => {
    it('should create estimate and send correct request when add is called with valid dto', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key: string) => (key === 'languageId' ? 'nl' : null));

      const results = [];
      const est = new CreateMEPEstimateDto('user', 'test');
      service.add(est).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate`);
      testRequest.flush(est);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].name).toBe('test');
      expect(results[0].estimatorName).toBe('user');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${estimateURI}/estimate`);
      expect(testRequest.request.body).toEqual(est);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl');
    });

    it('should use en-US Accept-Language header when add is called and languageId is not set', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

      const est = new CreateMEPEstimateDto('user', 'test');
      service.add(est).subscribe();

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate`);
      testRequest.flush(est);

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
    });
  });

  describe('delete', () => {
    it('should delete estimate when delete is called with id', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key: string) => (key === 'languageId' ? 'nl' : null));

      const results = [];
      service.delete('1').subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate/1`);
      testRequest.flush({ isDeleted: true });

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].isDeleted).toBeTruthy();
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${estimateURI}/estimate/1`);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl');
    });

    it('should use en-US Accept-Language header when delete is called and languageId is not set', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

      service.delete('2').subscribe();

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate/2`);
      testRequest.flush(null);

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
    });
  });

  describe('update', () => {
    it('should update estimate and send correct request when update is called with valid dto', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key: string) => (key === 'languageId' ? 'nl' : null));

      const results = [];
      const est = estimate(
        '1',
        'code',
        'ABC',
        undefined,
        undefined,
        'customPayload',
        false,
        '1',
        '1',
        new Date(),
        null,
        null,
        [],
        false,
        new Date(),
        [],
        null,
        false,
        null,
        null,
        null,
        '',
        false,
        'projectName',
        '',
        1,
        []
      );
      service.update(est).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate`);
      testRequest.flush(est);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('code');
      expect(results[0].estimatorName).toBe('ABC');
      expect(results[0].customPayload).toBe('customPayload');
      expect(results[0].projectId).toBe('1');
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${estimateURI}/estimate`);
      expect(testRequest.request.body).toEqual(est);
      expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
      expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl');
    });

    it('should use en-US Accept-Language header when update is called and languageId is not set', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

      const est = estimate(
        '1',
        'code',
        'ABC',
        undefined,
        undefined,
        '',
        false,
        '1',
        '1',
        new Date(),
        null,
        null,
        [],
        false,
        new Date(),
        [],
        null,
        false,
        null,
        null,
        null,
        '',
        false,
        'projectName',
        '',
        1,
        []
      );
      service.update(est).subscribe();

      const testRequest = httpTestingController.expectOne(`${estimateURI}/estimate`);
      testRequest.flush(est);

      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
    });
  });
});

export class EstimateServiceStub {
  static provide() {
    return { provide: EstimateService, useFactory: () => new EstimateServiceStub() };
  }

  get() {
    return of([]);
  }
  getById() {
    return of(undefined);
  }
  add() {
    return of(undefined);
  }
  delete() {
    return of(true);
  }
  update() {
    return of(true);
  }
}
