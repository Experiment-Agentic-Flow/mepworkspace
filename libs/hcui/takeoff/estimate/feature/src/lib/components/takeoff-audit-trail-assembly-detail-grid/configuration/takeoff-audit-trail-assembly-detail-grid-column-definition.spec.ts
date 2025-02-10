import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { DiscountMultiplierCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SourceCellTemplateComponent } from '../../templates/source-cell-template/source-cell-template.component';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';

describe('TakeoffAuditTrailAssemblyDetailGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  describe('configure Takeoff Audit Trail columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: false,
          width: 300,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizeString',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'installationType',
        expected: {
          dataField: 'componentProperties.installationType',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'componentProperties.material',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'color',
        expected: {
          dataField: 'componentProperties.color',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'finish',
        expected: {
          dataField: 'componentProperties.finish',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'count',
        expected: {
          dataField: 'count',
          alignment: 'right',
          width: 95,
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,      
        },
      },
      {
        propertyName: 'length',
        expected: {
          dataField: 'length',
          alignment: 'right',
          width: 95,
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition  );

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('countCalculateDisplayValue', () => {
    it('should return the assembly count if assembly type is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
     
      const result = definitions.countCalculateDisplayValue({ assemblyType: 'C', assemblyCount: 5, quantity: 10 });
      
      expect(result).toEqual(5);
    });

    it('should return the quantity if assembly type is null and measuretype is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
     
      const result = definitions.countCalculateDisplayValue({ assemblyType: null, measureType: 'count', assemblyCount: 5, quantity: 10 });
      
      expect(result).toEqual(10);
    });

    it('should return null if assembly type is not count and measuretype is not count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
     
      const result = definitions.countCalculateDisplayValue({ assemblyType: 'L', measureType: 'length', assemblyCount: 5, quantity: 10 });
      
      expect(result).toBeNull();
    });
  });

  describe('lengthCalculateDisplayValue', () => {
    it('should return the assembly length if assembly type is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
     
      const result = definitions.lengthCalculateDisplayValue({ assemblyType: 'L', assemblyLength: 5, quantity: 10 });
      
      expect(result).toEqual(5);
    });

    it('should return the quantity if assembly type is null and measuretype is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
     
      const result = definitions.lengthCalculateDisplayValue({ assemblyType: null, measureType: 'length', assemblyLength: 5, quantity: 10 });
      
      expect(result).toEqual(10);
    });

    it('should return null if assembly type is not length and measuretype is not length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridColumnDefinition);
     
      const result = definitions.lengthCalculateDisplayValue({ assemblyType: 'C', measureType: 'count', assemblyLength: 5, quantity: 10 });
      
      expect(result).toBeNull();
    });
  });


});
