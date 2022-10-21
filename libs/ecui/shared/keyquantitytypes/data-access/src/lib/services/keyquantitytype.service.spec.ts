import { TestBed } from '@angular/core/testing';

import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { KeyQuantityTypeService } from './keyquantitytype.service';
import { KeyQuantityTypeDto } from '../models/dto/keyquantitytype';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService.spec';
import { of } from 'rxjs';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };
describe(KeyQuantityTypeService.name, () => {
  const keyQuantityTypes = (
    id: string, 
    name: string = '',
    datemodified: Date = undefined): KeyQuantityTypeDto => ({
    id,
    name: name || `name-${id}`,
    lastModified: datemodified,
    lastModifiedBy: "",
    lastModifiedById: "",
    created: datemodified,
    createdBy: "",
    createdById: "",
  });

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: KeyQuantityTypeService = TestBed.inject(KeyQuantityTypeService);
    expect(service).toBeTruthy();
  });

  it('should check getAllKeyQuantityTypes', () => {
    const service: KeyQuantityTypeService = TestBed.inject(KeyQuantityTypeService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costLibrary = [keyQuantityTypes('1'), keyQuantityTypes('2', 'name')];
    service.getAllKeyQuantityTypes().subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/keyquantitytypes/`);
    testRequest.flush(costLibrary);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('name-1');
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('name');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/keyquantitytypes/`);
  });

  

  it('should check hardDeleteKeyQuantityType', () => {
    const service: KeyQuantityTypeService = TestBed.inject(KeyQuantityTypeService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const keyQuantityType = keyQuantityTypes('1', 'harddelete');
    service.hardDeleteKeyQuantityType(keyQuantityType.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/keyquantitytypes/${keyQuantityType.id}/hard`);
    testRequest.flush(keyQuantityType);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('harddelete');
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/keyquantitytypes/${keyQuantityType.id}/hard`);
  });
});

export class KeyQuantityTypeServiceStub extends CrudServiceStub {
  static provide() { return { provide: KeyQuantityTypeService, useFactory: () => new KeyQuantityTypeServiceStub() } }

  getAllKeyQuantityTypes() { return of([]); }
  hardDeleteKeyQuantityType(id: string) { return of(undefined) } 
}