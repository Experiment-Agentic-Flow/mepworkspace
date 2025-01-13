import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { CustomCellTemplateComponent } from '../templates/custom-cell-template/custom-cell-template.component';
import { InvisibleUnicode, invisibleUnicodeText } from '../../../constants/take-off-item-description.constants';
import { ValidationCallbackData } from 'devextreme/common';

describe('TakeoffItemGridColumnDefinition', () => {
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      getAllDocumentNames: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [TakeoffItemGridColumnDefinition, { provide: StateService, useFactory: () => stateService }],
    });
  });

  describe('configure takeoff item grid columns', () => {
    const cases = [
      {
        propertyName: 'itemDescription',
        expected: {
          width: 200,
          dataField: 'itemDescription',
          name: 'itemDescription',
          dataType: 'string',
          alignment: 'left',
          allowEditing: true,
          allowFiltering: true,
          allowFixing: true
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          width: 70,
          dataField: 'itemType',
          name: 'itemType',
          dataType: 'string',
          allowFiltering: true,
          allowFixing: true,
          allowEditing: true,
          customEditCellTemplate: {
            templateName: 'itemTypeLookupTemplate',
            component: ItemTypeCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'documentName',
        expected: {
          width: 80,
          dataField: 'jobModelId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  it('should append unitSuffix to the translated caption and return correct column definition', () => {
    const field = 'bottomSurfaceArea';
    const caption = 'bottomSurfaceArea';
    const unitSuffix = ' (m²)';
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'Bottom Surface Area';
    };
    const columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    const result = columnDefinition.getDefaultColumnDefinitions(field, caption, unitSuffix);
    expect(result.caption).toEqual('Bottom Surface Area (m²)');
  });

  describe('grid columns', () => {
    let columnDefinition: TakeoffItemGridColumnDefinition;

    beforeEach(() => {
      columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    });

    it('should display the item description column', () => {
      expect(columnDefinition.itemDescription.visible).toBeTruthy();
    });

    it('should display the item type column', () => {
      expect(columnDefinition.itemType.visible).toBeTruthy();
    });

    it('should display the document name column', () => {
      expect(columnDefinition.documentName.visible).toBeTruthy();
    });

    it('should return the document name filter expression with multiple file id', () => {
      stateService.getAllDocumentNames = () => {
        return [
          { id: '1-1', name: 'Document 1' },
          { id: '1-2', name: 'Document 1 2' },
        ];
      };
      const result = columnDefinition.documentNameFilterExpression('Document 1');
      expect(result).toEqual([['jobModelId', '=', '1-1'], 'or', ['jobModelId', '=', '1-2']]);
    });
  });

  it('should return the column configurations for the specified Property column name', () => {
    const columnName = 'Family Name, other';
    const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
    const columnConfigurations = definitions.getPropertiesColumnConfigurations(columnName);

    expect(columnConfigurations.width).toEqual(85);
    expect(columnConfigurations.dataField).toEqual(columnName);
    expect(columnConfigurations.name).toEqual(columnName);
    expect(columnConfigurations.dataType).toEqual('string');
    expect(columnConfigurations.caption).toEqual('Family Name');
    expect(columnConfigurations.allowEditing).toBeFalsy();
    expect(columnConfigurations.allowFiltering).toBeTrue();
    expect(columnConfigurations.allowSearch).toBeTrue();
    expect(columnConfigurations.customCellTemplate.templateName).toEqual('customCellTemplate');
    expect(columnConfigurations.customCellTemplate.component).toEqual(CustomCellTemplateComponent);
  });

  describe(TakeoffItemGridColumnDefinition.descriptionCustomValidation.name, () => {
    const cases: { request: string; expected: boolean }[] = [
      { request: null, expected: false },
      { request: undefined, expected: false },
      { request: '', expected: false },
      { request: InvisibleUnicode.ZeroWidthSpace, expected: false },
      { request: InvisibleUnicode.ZeroWidthNonJoiner, expected: false },
      { request: InvisibleUnicode.ZeroWidthJoiner, expected: false },
      { request: invisibleUnicodeText, expected: false },
      { request: `aBc${InvisibleUnicode.ZeroWidthSpace}DeF`, expected: true },
      { request: `aBc${InvisibleUnicode.ZeroWidthNonJoiner}DeF`, expected: true },
      { request: `aBc${InvisibleUnicode.ZeroWidthJoiner}DeF`, expected: true },
      { request: `aBc${invisibleUnicodeText}DeF`, expected: true },
    ];

    cases.forEach((testData) => {
      it(`should return ${testData.expected} for ${testData.request}`, () => {
        const result = TakeoffItemGridColumnDefinition.descriptionCustomValidation({
          value: testData.request,
        } as ValidationCallbackData);

        expect(result).toEqual(testData.expected);
      });
    });
  });
});
