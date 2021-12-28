import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ScalesService } from '../../../services/scales.service';
import { MockModule } from 'ng-mocks';
import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

describe('DrawingGridColumnDefinition', () =>
{
  beforeEach(() => {
    const scalesServiceStub = {
      scales$: of([]),
    };
    const drawingsFacadeStub = {
      allDrawings$: of()
    }

    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), TranslocoTestingModule],
      providers: [DrawingGridColumnDefinition,
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      { propertyName: 'selection', expected: { type:'selection', headerCellTemplate: 'multiSelection', width: '7%' } },
      { propertyName: 'thumbnailPath', expected: { dataField: 'thumbnailPath', alignment: 'left', cssClass: 'read-only-cell', width: '13%' } },
      { propertyName: 'name', expected: { dataField: 'name', alignment: 'left', allowSorting: true, cssClass: 'read-only-cell', width: '20%' } },
      { propertyName: 'hasAnnotations', expected: { dataField: 'hasAnnotations', alignment: 'left', cssClass: 'read-only-cell', width: '10%' } },
      { propertyName: 'status', expected: { dataField: 'status', alignment: 'left', cssClass: 'read-only-cell', width: '15%' } },
      { propertyName: 'scale', expected: { dataField: 'scaleId', alignment: 'left', cssClass: 'read-only-cell', width: '15%' } },
      { propertyName: 'uploaded', expected: { dataField: 'createdDate', alignment: 'left', cssClass: 'read-only-cell', dataType: 'date', width: '10%' } },
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DrawingGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('validateUniqueName', () => {
    it('should pass validation if the current drawing name exist in drawings list', () => {
      const eventArg = <any>{
        data: <any>{ id: 'test' },
        value: 'test-data',
      };

      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.drawings = <any>[{ id: 'test', name: 'test-data' }];
      const result = definitions.validateUniqueName(eventArg);
      expect(result).toBeTruthy();
    });

    it('should fail validation if the current drawing name already exist', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.drawings = <any>[{ id: 'test', name: 'test-data' }, { id: 'test1', name: 'test-data1' }];
      const eventArg = <any>{
        data: <any>{ id: 'test' },
        value: 'test-data',
      };

      definitions.validateUniqueName(eventArg);
      const eventArg2 = <any>{
        data: <any>{ id: 'test' },
        value: 'test-data1',
      };

      const result2 = definitions.validateUniqueName(eventArg2);
      expect(result2).toBeFalsy();
    });

    it('should call validateUniqueName if the current drawing name does not exists in drawings list', () => {
      const eventArg = <any>{
        data: <any>{ id: 'test' },
        value: '',
      };

      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.drawings = <any>[{ id: 'test', name: 'test-data' }];
      const result = definitions.validateUniqueName(eventArg);

      expect(result).toBeTruthy();
    });
  });

  it(`should set isAlive to false on ngOnDestroy`, () => {
    const definitions = TestBed.inject(DrawingGridColumnDefinition);
    definitions.ngOnDestroy()
    expect(definitions.isAlive).toBeFalsy();
  });

});
