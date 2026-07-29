import { TestBed } from '@angular/core/testing';

import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CosttypeService } from './costtypes.service';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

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
    displayNameRateTableDatabaseName: string = '',
    displayNameRateTableName: string = '',
    displayNameRateTableColumnName: string = '',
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
    conversionFlags: number = undefined
  ): CostTypeDto => ({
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
    displayNameRateTableDatabaseName,
    displayNameRateTableName,
    displayNameRateTableColumnName,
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
    conversionFlags,
  });

  let service: CosttypeService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }],
    });
    service = TestBed.inject(CosttypeService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getAllCostTypes', () => {
    it('should return all cost types when request succeeds', () => {
      const costLibrary = [costtypes('1'), costtypes('2', 'code')];
      let result: CostTypeDto[];

      service.getAllCostTypes().subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/`);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/costtypes/`);
      testRequest.flush(costLibrary);

      expect(result).toBeDefined();
      expect(result.length).toBe(2);
      expect(result[0].id).toBe('1');
      expect(result[0].name).toBe('name-1');
      expect(result[1].id).toBe('2');
      expect(result[1].name).toBe('code');
    });
  });

  describe('duplicateCostType', () => {
    it('should POST to duplicate endpoint and return the duplicated cost type when given a valid id', () => {
      const costType = costtypes('1', 'duplicate');
      let result: CostTypeDto;

      service.duplicateCostType(costType.id).subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(
        `${config.costLibraryURI}/costtypes/${costType.id}/duplicate`
      );
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/costtypes/${costType.id}/duplicate`);
      expect(testRequest.request.body).toBeNull();
      testRequest.flush(costType);

      expect(result).toBeDefined();
      expect(result.id).toBe('1');
      expect(result.name).toBe('duplicate');
    });
  });

  describe('getExisitingCostTypeData', () => {
    it('should GET validate endpoint without id when currentTypeId is not provided', () => {
      const costType = costtypes('1', 'newCostTypeText');
      let result: CostTypeDto;

      service.getExisitingCostTypeData(costType.name).subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(
        `${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType.name}`
      );
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        `${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType.name}`
      );
      testRequest.flush(costType);

      expect(result).toBeDefined();
      expect(result.id).toBe('1');
      expect(result.name).toBe('newCostTypeText');
    });

    it('should GET validate endpoint with id when currentTypeId is provided', () => {
      const costType = costtypes('2', 'oldCostTypeText');
      let result: CostTypeDto;

      service.getExisitingCostTypeData(costType.name, costType.id).subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(
        `${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType.name}/${costType.id}`
      );
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        `${config.costLibraryURI}/costtypes/ValidateCostTypeChange/${costType.name}/${costType.id}`
      );
      testRequest.flush(costType);

      expect(result).toBeDefined();
      expect(result.id).toBe('2');
      expect(result.name).toBe('oldCostTypeText');
    });
  });

  describe('hardDeleteCostType', () => {
    it('should DELETE hard endpoint and return the deleted cost type when given a valid id', () => {
      const costType = costtypes('1', 'harddelete');
      let result: CostTypeDto;

      service.hardDeleteCostType(costType.id).subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/${costType.id}/hard`);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/costtypes/${costType.id}/hard`);
      testRequest.flush(costType);

      expect(result).toBeDefined();
      expect(result.id).toBe('1');
      expect(result.name).toBe('harddelete');
    });
  });

  describe('add', () => {
    it('should POST the cost type and return the saved record when called', () => {
      const toAdd = costtypes('1', 'new');
      let result: CostTypeDto;

      service.add(toAdd).subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/`);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(toAdd);
      testRequest.flush(toAdd);

      expect(result).toEqual(toAdd);
    });
  });

  describe('update', () => {
    it('should PATCH the cost type with the provided patch when called', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'renamed');

      service.update<CostTypeDto>('1', patch).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/1`);
      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.body).toEqual(patch.items);
      testRequest.flush(costtypes('1', 'renamed'));
    });
  });

  describe('delete', () => {
    it('should send a DELETE request and return the result when called', () => {
      let deleteResult: boolean;

      service.delete('1').subscribe((r) => (deleteResult = r));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/1`);
      expect(testRequest.request.method).toEqual('DELETE');
      testRequest.flush(true);

      expect(deleteResult).toBe(true);
    });
  });

  describe('restore', () => {
    it('should GET the restore endpoint and return the restored cost type when called', () => {
      const restored = costtypes('1', 'restored');
      let result: CostTypeDto;

      service.restore<CostTypeDto>('1').subscribe((r) => (result = r));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/1/restore`);
      expect(testRequest.request.method).toEqual('GET');
      testRequest.flush(restored);

      expect(result).toEqual(restored);
    });
  });

  describe('headers', () => {
    it('should use the stored languageId as the Accept-Language header when present', () => {
      localStorage.setItem('languageId', 'fr-CA');

      service.getAllCostTypes().subscribe();

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/costtypes/`);
      testRequest.flush([]);

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('fr-CA');
      localStorage.removeItem('languageId');
    });
  });
});
