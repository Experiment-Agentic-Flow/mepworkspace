import { TestBed } from '@angular/core/testing';

import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CosttypeService } from './costtypes.service';
import { CostTypeDto } from '../models/dto/costtype';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService';
import { of } from 'rxjs';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };
describe(CosttypeService.name, () => {
  const costtypes = (
    id: string, 
    name: string = '',
    datemodified: Date = undefined,
    iconName: string = '',
    costCategory: string = '',
    code: string = '',
    order: number = undefined,
    quantityAdjustmentMethod: number = undefined,
    costAdjustmentMethod: number = undefined,
    displayNameCode: string = '',
    displayNameLabEqDatabaseName: string = '',
    displayNameLabEqRateTableName: string = '',
    displayNameLabEqRateTableColumnName: string = '',
    displayNameConversion: string = '',
    displayNameConversionAdjusted: string = '',
    displayNameConversionUnit: string = '',    
    displayNameQuantity: string = '',
    displayNameQuantityAdjustment: string = '',
    displayNameQuantityAdjustmentMethod: string = '',
    displayNameQuantityAdjusted: string = '',
    displayNameUnit: string = '',
    displayNameRate: string = '',
    displayNameCostAdjustment: string = '',
    displayNameCostAdjustmentMethod: string = '',
    displayNameRateAdjusted: string = '',
    displayNameUnitCost: string = '',
    displayNameUnitCostAdjusted: string = '',
    displayNameTotal: string = '',
    displayNameTotalAdjusted: string = '',
    displayNameGrossUnitCost: string = '',
    displayNameGrossTotal: string = '',
    conversionFlags: number = undefined): CostTypeDto => ({
    id,
    name: name || `name-${id}`,
    lastModified: datemodified,
    iconName,
    costCategory,
    code,
    order,
    quantityAdjustmentMethod,
    costAdjustmentMethod,
    displayNameCode,
    displayNameLabEqDatabaseName,
    displayNameLabEqRateTableName,
    displayNameLabEqRateTableColumnName,
    displayNameConversion,
    displayNameConversionAdjusted,
    displayNameConversionUnit: displayNameConversionUnit,
    displayNameQuantity,
    displayNameQuantityAdjustment,
    displayNameCostAdjustmentMethod,
    displayNameCostAdjustment,
    displayNameGrossTotal,
    displayNameGrossUnitCost,
    displayNameQuantityAdjusted,
    displayNameQuantityAdjustmentMethod,
    displayNameRate,
    displayNameRateAdjusted,
    displayNameTotal,
    displayNameTotalAdjusted,
    displayNameUnit,
    displayNameUnitCost,
    displayNameUnitCostAdjusted,
    conversionFlags
    
  });

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: CosttypeService = TestBed.inject(CosttypeService);
    expect(service).toBeTruthy();
  });

  it('should check getAllCostTypes', () => {
    const service: CosttypeService = TestBed.inject(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costLibrary = [costtypes('1'), costtypes('2', 'code')];
    service.getAllCostTypes().subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/`);
    testRequest.flush(costLibrary);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('name-1');
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('code');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/costtypes/`);
  });

  it('should check duplicateCostType', () => {
    const service: CosttypeService = TestBed.inject(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costType = costtypes('1', 'duplicate');
    service.duplicateCostType(costType.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/${costType.id}/duplicate`);
    testRequest.flush(costType);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('duplicate');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/costtypes/${costType.id}/duplicate`);
  });

  it('should check getExisitingCostTypeData', () => {
    const service: CosttypeService = TestBed.inject(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costType1 = costtypes('1', 'newCostTypeText');
    const costType2 = costtypes('2', 'oldCostTypeText')
    service.getExisitingCostTypeData(costType1.name).subscribe(result => {
      results.push(result);
    })

    const testRequest1 = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType1.name}`);
    testRequest1.flush(costType1);

    service.getExisitingCostTypeData(costType2.name, costType2.id).subscribe(result => {
      results.push(result);
    })

    const testRequest2 = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType2.name}/${costType2.id}`);
    testRequest2.flush(costType2);

    expect(results).toBeDefined();
    expect(results.length).toBe(2);

    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('newCostTypeText');

    expect(results[1].id).toBe('2');
    expect(results[1].name).toBe('oldCostTypeText');

    expect(testRequest1.request.method).toEqual('GET');
    expect(testRequest1.request.url).toEqual(`${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType1.name}`);

    expect(testRequest2.request.method).toEqual('GET');
    expect(testRequest2.request.url).toEqual(`${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType2.name}/${costType2.id}`);
  });

  it('should check hardDeleteCostType', () => {
    const service: CosttypeService = TestBed.inject(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costType = costtypes('1', 'harddelete');
    service.hardDeleteCostType(costType.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/${costType.id}/hard`);
    testRequest.flush(costType);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('harddelete');
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/costtypes/${costType.id}/hard`);
  });
});

export class CostTypeServiceStub extends CrudServiceStub {
  static provide() { return { provide: CosttypeService, useFactory: () => new CostTypeServiceStub() } }

  getAllCostTypes() { return of([]); }
  duplicateCostType(id: string) { return of(undefined); }
  getExisitingCostTypeData(newCostTypeText: string, currentTypeId?: string) { return of(undefined); } 
  hardDeleteCostType(id: string) { return of(undefined) } 
}