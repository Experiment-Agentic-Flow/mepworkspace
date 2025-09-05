import { TestBed } from '@angular/core/testing';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { ColumnFactory } from './column.factory';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { TimeFormattedTooltipCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/directives';

describe('ColumnFactory', () => {
  beforeEach(() => {
    const featureFlagsApiStub = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    jest.clearAllMocks();
    const scopes = [];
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
        ColumnFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    });
  });

  [
    {
      dataField: 'catalogNumber',
      caption: 'a',
    },
    {
      dataField: 'itemDescription',
      caption: 'b',
    },
    {
      dataField: 'size',
      caption: 'c',
      customFilterKey: 'componentName',
    },
    {
      dataField: 'itemType',
      caption: 'd',
      customFilterKey: 'productType',
    },
    {
      dataField: 'manufacturerName',
      caption: 'e',
      customFilterKey: 'manufacturerName'
    },
    {
      dataField: 'material',
      caption: 'material',
      customFilterKey: 'material',
    },
    {
      dataField: 'color',
      caption: 'color',
      customFilterKey: 'color',
    },
    {
      dataField: 'finish',
      caption: 'finish',
      customFilterKey: 'finish',
    },
    {
      dataField: 'unitPrice',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      caption: 'e',
    },
    {
      dataField: 'priceQuantity',
      caption: 'g',
    },
    {
      dataField: 'installationType',
      caption: 'h',
      customFilterKey: 'installType'
    },
  ].forEach((expectedColumn) => {
    it(`should provide the component column ${expectedColumn.dataField} definition including a translated caption`, () => {
      const validTranslationKey = `columns.${expectedColumn.dataField}`;
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockImplementation((key) => {
        if (key === validTranslationKey) {
          return of(expectedColumn.caption);
        }
        return of('');
      });

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining([expect.objectContaining(expectedColumn)]));
    });
  });

  it('should check the customCellTemplate definition for laborHours column', () => {
    const subject = TestBed.inject(ColumnFactory);
    let columns: MEPColumnOptions[];
    subject.getColumns().subscribe((result) => (columns = result));

    const column = columns.filter((c) => c.dataField === 'laborHours');
    expect(column).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          customCellTemplate: {
            templateName: 'mepTimeFormattedTooltip',
            component: TimeFormattedTooltipCellTemplateComponent
          },
        })
      ])
    );
  });

  [
    {
      dataField: 'size',
      columnName: 'Size'
    },
    {
      dataField: 'itemType',
      columnName: 'Installation Type'
    },
    {
      dataField: 'itemType',
      columnName: 'Installation Type'
    },
    {
      dataField: 'manufacturerName',
      columnName: 'Manufacturer'
    },
    {
      dataField: 'material',
      columnName: 'Material'
    },
    {
      dataField: 'color',
      columnName: 'Color'
    },
    {
      dataField: 'finish',
      columnName: 'Finish'
    },
  ].forEach((expectedColumn) => {
    it(`should allow filtering on the ${expectedColumn.columnName} column if TruEst_DEV_FilterTopazResults is enabled`, () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
        if (arg === 'TruEst_DEV_FilterTopazResults') {
          return signal(true);
        }
        return signal(false);
      });
      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];

      // Act
      subject.getColumns().subscribe((result) => (columns = result));

      // Assert
      const manufacturerColumn = columns.find((c) => c.dataField === expectedColumn.dataField);
      expect(manufacturerColumn.allowFiltering).toEqual(true);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it('should contain currency for price column', () => {
    const subject = TestBed.inject(ColumnFactory);
    let columns: MEPColumnOptions[];
    subject.getColumns().subscribe((result) => (columns = result));

    const columnConfiguration = columns.find((c) => c.caption === 'columns.unitPrice');
    expect(columnConfiguration.headerCellTemplate).toEqual('currencyHeaderCell');
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });

  [
    {
      dataField: 'unitPrice',
      dataType: 'number',
    },
    {
      dataField: 'priceQuantity',
      dataType: 'number',
    },
    {
      dataField: 'laborHours',
      dataType: 'number',
    },
  ].forEach((expectedColumn) => {
    it(`should set the data type to number for the component column ${expectedColumn.dataField}`, () => {
      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining([expect.objectContaining(expectedColumn)]));
    });
  });
});
