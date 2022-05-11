import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { WbsService } from './wbs.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { WbsDto } from '../models/dto/wbs';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';

const config: WorkBreakdownStructuresConfig = <any>{ wbsURI: 'https://dev-wbsTest' };

describe(WbsService.name, () => {
  const wbs = (
    id: string,
    code: string = '',
    name: string = '',
    libraryId: string = '',
    quantity: string = '',
    unit: string = '',
    parentWorkBreakDownId: string = '',
    workBreakDownTypeId: string = '',
    lastModified: Date = undefined,
    lastModifiedBy: string = '',
    rootWorkBreakDownTypeId: string
  ): WbsDto => ({
    id,
    code: code || `code-${id}`,
    name: name || `name-${id}`,
    libraryId,
    quantity,
    unit,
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

  it('should be created', () => {
    const service: WbsService = TestBed.inject(WbsService);
    expect(service).toBeTruthy();
  });

  it('should check getWbses', () => {
    const service: WbsService = TestBed.inject(WbsService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const wbses = [wbs('1','','','1','','','','',new Date(),'',''), wbs('2', 'code', 'name','1','','','','',new Date(),'','')];
    service.getWbses().subscribe(result => {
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
