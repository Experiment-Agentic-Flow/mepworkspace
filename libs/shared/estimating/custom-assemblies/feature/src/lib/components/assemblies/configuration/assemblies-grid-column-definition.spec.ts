import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { de } from 'date-fns/locale';

fdescribe('AssembliesGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssembliesGridColumnDefinition,
        { provide: TranslocoService, useValue: { getActiveLang: () => {} } },
      ],
    });
  });

  describe('configure assemblies columns', () => {
    const cases = [
      {
        propertyName: 'assemblyDescription',
        expected: {
          dataField: 'description',
          caption: 'caption',
          allowSorting: false,
          allowFiltering: false,
          width: '33%',
        },
      },
      {
        propertyName: 'designationDescription',
        expected: {
          dataField: 'description',
          caption: 'caption',
          allowSorting: false,
          allowFiltering: false,
          width: '33%',
        },
      },
      {
        propertyName: 'creationDate',
        expected: {
          dataField: 'created',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowFiltering: false,
          width: '33%',
        },
      },
      {
        propertyName: 'modificationDate',
        expected: {
          dataField: 'modified',
          cssClass: 'read-only-cell',
          caption: 'caption',
          allowResizing: false,
          allowSorting: false,
          allowFiltering: false,
          width: '33%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(AssembliesGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });

    it('should translate the assemblyTakeoffType column', () => {
      const transloco = TestBed.inject(TranslocoService);
      
      transloco.translate = (val) => {
        return <any>val;
      };
      jest.spyOn(transloco, 'translate');

      const definitions = TestBed.inject(AssembliesGridColumnDefinition);
      
      const calculateDisplayValue = definitions.assemblyTakeoffType.calculateDisplayValue;
      if (typeof calculateDisplayValue === 'function') {
        calculateDisplayValue.call(definitions.assemblyTakeoffType, {});
      }

      expect(transloco.translate).toHaveBeenCalled();
    });
  });
});
