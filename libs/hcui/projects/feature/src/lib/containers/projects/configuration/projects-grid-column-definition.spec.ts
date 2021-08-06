import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ProjectsGridColumnDefinition } from './projects-grid-column-definition';

describe('ProjectsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [ProjectsGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {propertyName: 'name',  expected: { dataField: 'name', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100,width: "50%"  } },
      {propertyName: 'industry', expected: { dataField: 'industry', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100,width: "50%"  }},
      {propertyName: 'createdBy', expected: { dataField: 'createdBy', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100,width: "25%"  }},
      {
        propertyName: 'lastModified', 
        expected: { 
          dataField: 'lastModified', 
          alignment: 'left', 
          cssClass: 'read-only-cell', 
          minWidth: 100,
          width: "25%" ,  
          dataType: 'date',
          format: 'shortDate', 
        }},
      {propertyName: 'sortOrder',  expected: { dataField: 'sortOrder', alignment: 'left', cssClass: 'read-only-cell', visible: false, sortOrder: 'asc' } },   
    
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ProjectsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
