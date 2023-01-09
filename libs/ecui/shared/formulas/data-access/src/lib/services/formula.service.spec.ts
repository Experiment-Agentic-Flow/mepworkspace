import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FormulaService } from './formula.service';
import { FormulaDto, Variable } from '@hcworkspace/ecui/shared/formulas/feature';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService';

const config: CostLibraryConfig = <any>{ formulaURI: 'https://dev-formulaTest' };

describe(FormulaService.name, () => {
  const formula = (
    id: string = '',
    name: string = '',
    variables: Variable[] = [],
      unit: string = '',
    formulaMetaData: string = '',
    formulaDefinition: string = ''): FormulaDto => ({
      id: id,
      name: name || `name-${id}`,
      isDeleted: false,
      variables: variables,
      unit: unit,
      formulaMetaData: formulaMetaData,
      formulaDefinition: formulaDefinition
    })

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [
      { provide: CostLibraryConfig, useFactory: () => config }
    ]
  }));

  it('should be created', () => {
    const service: FormulaService = TestBed.inject(FormulaService);
    expect(service).toBeTruthy();
  });

  it('should get formulas', () => {
    const service: FormulaService = TestBed.inject(FormulaService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const formulas = [formula('1'), formula('2', 'name')];
    service.getFormulas().subscribe(result => {
      results.push(...result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/formulas/`);
    testRequest.flush(formulas);

    expect(results).toBeDefined();
    expect(results.length).toBe(2);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('name-1');
    expect(results[1].id).toBe('2');
    expect(results[1].name).toBe('name');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/formulas/`);
  });
});

export class FormulaServiceStub extends CrudServiceStub {
  static provide() { return { provide: FormulaService, useFactory: () => new FormulaServiceStub() } }

  getFormulas() { return of([]) }
}
