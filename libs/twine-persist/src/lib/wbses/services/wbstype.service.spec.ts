import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { WbsTypeService } from './wbstype.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WbsTypeDto, WbsTypeClients } from 'libs/twine-persist/src/lib/wbses/models/dto/wbstype';
import { WbsDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbs';

const config: TwinePersistConfig = <any>{ wbsURI: 'https://dev-wbsTest' };

describe(WbsTypeService.name, () => {
  let wbsType = (
    id: string,
    code: string = '',
    name: string = '',
    order: number = undefined,
    parentWorkBreakDownTypeId: string = '',
    rootWorkBreakDownTypeId: string = '',
    wbsHierarchyId: string = '',
    isJobCostCategory: boolean = false,
    lastModifiedBy: string = '',
    lastModified: Date = undefined,
    isOnline: boolean = true,
    wbses: WbsDto[] = [],
    created: Date = undefined,
    createdBy: string = '',
    isDefault: boolean = true,
    wbsTypeClient: WbsTypeClients = undefined,
    clientId: string = ''
    ): WbsTypeDto => ({
      id,
      code: code || `code-${id}`,
      name: name || `name-${id}`,
      order,
      parentWorkBreakDownTypeId,
      rootWorkBreakDownTypeId,
      wbsHierarchyId,
      isJobCostCategory,
      lastModified,
      lastModifiedBy,
      isOnline,
      wbses,
      created,
      createdBy,
      isDefault,
      wbsTypeClient,
      clientId
    })

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule, HttpClientTestingModule],
    providers: [{ provide: TwinePersistConfigService, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: WbsTypeService = TestBed.get(WbsTypeService);
    expect(service).toBeTruthy();
  });

  it('should check getWbsTypes', () => {
    const service: WbsTypeService = TestBed.get(WbsTypeService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let wbses = [wbsType('1'), wbsType('2', 'code','name')];
    service.getWbsTypes().subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/`);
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
    expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/`);
  });

  it('should check addHierarchy', () => {
    const service: WbsTypeService = TestBed.get(WbsTypeService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let wbses = [wbsType('1'), wbsType('2', 'code','name')];
    service.addHierarchy(wbses).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/addhierarchy`);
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
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/addhierarchy`);
  });

  it('should check getWbsTypesByRootWorkBreakDownTypeId', () => {
    const service: WbsTypeService = TestBed.get(WbsTypeService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let wbses = [wbsType('1'), wbsType('2', 'code','name')];
    service.getWbsTypesByRootWorkBreakDownTypeId(wbses[0].id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/${wbses[0].id}/hierarchy`);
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
    expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/${wbses[0].id}/hierarchy`);
  });
});
