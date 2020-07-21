import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CosttypeService } from './costtypes.service';
import { CostTypeDto } from 'libs/twine-persist/src/lib/costtypes/models/dto/costtype';

const config: TwinePersistConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };
describe(CosttypeService.name, () => {
  let costtypes = (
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
    displayNameConversion: string = '',
    displayNameConversionAdjusted: string = '',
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
    displayNameConversion,
    displayNameConversionAdjusted,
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
    imports: [HttpClientModule, HttpClientTestingModule],
    providers: [{ provide: TwinePersistConfigService, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: CosttypeService = TestBed.get(CosttypeService);
    expect(service).toBeTruthy();
  });

  it('should check getAllCostTypes', () => {
    const service: CosttypeService = TestBed.get(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let costLibrary = [costtypes('1'), costtypes('2', 'code')];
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
    const service: CosttypeService = TestBed.get(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let costType = costtypes('1', 'duplicate');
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
    const service: CosttypeService = TestBed.get(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let costType1 = costtypes('1', 'newCostTypeText');
    let costType2 = costtypes('2', 'oldCostTypeText')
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
    const service: CosttypeService = TestBed.get(CosttypeService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let costType = costtypes('1', 'harddelete');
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
