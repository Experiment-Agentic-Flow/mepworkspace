import { TestBed } from '@angular/core/testing';
import {
  MeasureTypeCellTemplateComponent,
  ReplaceSizeHeaderCellTemplateComponent,
} from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ReplaceSizeCellTemplateComponent } from '../../templates/replace-size-cell-template/replace-size-cell-template.component';
import { ReplaceSizeEditCellTemplateComponent } from '../../templates/replace-size-edit-cell-template/replace-size-edit-cell-template.component';
import { TakeoffSelectedReplacementItemGridColumnDefinition } from './takeoff-selected-replacement-item-grid-column-definition';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

describe('TakeoffSelectedReplacementItemGridColumnDefinition', () => {
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.featureTopazUserPricing$ = of(false);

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
      providers: [
        TakeoffSelectedReplacementItemGridColumnDefinition,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  describe('configure Takeoff Selected Replacement columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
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
          allowEditing: true,
          customHeaderCellTemplate: {
            templateName: 'replaceSizeHeaderCellTemplate',
            component: ReplaceSizeHeaderCellTemplateComponent,
          },
          customCellTemplate: {
            templateName: 'replaceSizeCellTemplate',
            component: ReplaceSizeCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'replaceSizeEditCellTemplate',
            component: ReplaceSizeEditCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'itemIs',
        expected: {
          dataField: 'measureType',
          alignment: 'left',
          headerCellTemplate: 'defaultHeaderCell',
          customCellTemplate: {
            templateName: 'measureTypeTemplate',
            component: MeasureTypeCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          alignment: 'left',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'defaultCell',
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          alignment: 'left',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'defaultCell',
        },
      },
      {
        propertyName: 'price',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'precisionThreeCell',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffSelectedReplacementItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
