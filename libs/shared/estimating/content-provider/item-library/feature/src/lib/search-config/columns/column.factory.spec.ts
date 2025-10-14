import { TestBed } from '@angular/core/testing';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { ColumnFactory } from './column.factory';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/util';
import { LaborCustomDataField } from '@hcworkspace/shared/estimating/content-provider/item-library/model';

describe('ColumnFactory', () => {
  let laborHelperService: LaborHelperService;
  beforeEach(() => {
    jest.resetAllMocks();
    laborHelperService = MockService(LaborHelperService);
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
        { provide: LaborHelperService, useValue: laborHelperService },
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
      ],
    });
  });

  describe('Columns Configuration', () => {
    const expectedLabor1Columns = ColumnFactory.columns.map((column) =>
      column.dataField === `itemProps.${LaborCustomDataField.LaborHours}`
        ? { ...column, caption: '', visible: true }
        : { ...column, caption: '' }
    );
    const expectedLabor2Columns = ColumnFactory.columns.map((column) =>
      column.dataField === `itemProps.${LaborCustomDataField.Labor2Hours}`
        ? { ...column, caption: '', visible: true }
        : { ...column, caption: '' }
    );
    const expectedLabor3Columns = ColumnFactory.columns.map((column) =>
      column.dataField === `itemProps.${LaborCustomDataField.Labor3Hours}`
        ? { ...column, caption: '', visible: true }
        : { ...column, caption: '' }
    );
    const expectedNecaNormalColumns = ColumnFactory.columns.map((column) =>
      column.dataField === `itemProps.${LaborCustomDataField.NECANormal}`
        ? { ...column, caption: '', visible: true }
        : { ...column, caption: '' }
    );
    const expectedNecaDifficultColumns = ColumnFactory.columns.map((column) =>
      column.dataField === `itemProps.${LaborCustomDataField.NECADifficult}`
        ? { ...column, caption: '', visible: true }
        : { ...column, caption: '' }
    );
    const expectedNecaVeryDifficultColumns = ColumnFactory.columns.map((column) =>
      column.dataField === `itemProps.${LaborCustomDataField.NECAVeryDifficult}`
        ? { ...column, caption: '', visible: true }
        : { ...column, caption: '' }
    );
    const expectedNoLaborColumns = expectedLabor1Columns.map((column) =>
      column.dataField === `itemProps.${LaborCustomDataField.LaborHours}`
        ? { ...column, dataField: '', visible: true }
        : { ...column, caption: '' }
    );

    [
      {
        laborUnit: LaborUnits.TrimbleLabor,
        laborDataField: LaborCustomDataField.LaborHours,
        expectedColumn: expectedLabor1Columns,
      },
      {
        laborUnit: LaborUnits.Labor2,
        laborDataField: LaborCustomDataField.Labor2Hours,
        expectedColumn: expectedLabor2Columns,
      },
      {
        laborUnit: LaborUnits.Labor3,
        laborDataField: LaborCustomDataField.Labor3Hours,
        expectedColumn: expectedLabor3Columns,
      },
      {
        laborUnit: LaborUnits.Labor3,
        laborDataField: LaborCustomDataField.NECANormal,
        expectedColumn: expectedNecaNormalColumns,
      },
      {
        laborUnit: LaborUnits.Labor3,
        laborDataField: LaborCustomDataField.NECADifficult,
        expectedColumn: expectedNecaDifficultColumns,
      },
      {
        laborUnit: LaborUnits.Labor3,
        laborDataField: LaborCustomDataField.NECAVeryDifficult,
        expectedColumn: expectedNecaVeryDifficultColumns,
      },
    ].forEach((testCase) => {
      it(`should provide the correct column definition  - ${testCase.laborUnit}`, () => {
        const transloco = TestBed.inject(TranslocoService);

        jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));
        jest.spyOn(laborHelperService, 'getLaborDataField').mockImplementation((laborUnits: LaborUnits) => {
          return testCase.laborDataField;
        });
        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns(testCase.laborUnit).subscribe((result) => {
          columns = result;
        });
        expect(columns).toEqual(expect.arrayContaining(testCase.expectedColumn));
      });
    });

    it(`should provide the correct column definition when labor is not found in supported labor columns `, () => {
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns(LaborUnits.UKLabour).subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining(expectedNoLaborColumns));
    });

    it('should contain currency for price column', () => {
      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns(LaborUnits.TrimbleLabor).subscribe((result) => (columns = result));

      const columnConfiguration = columns.find((c) => c.caption === 'columns.price');
      expect(columnConfiguration.headerCellTemplate).toEqual('currencyHeaderCell');
    });
  });

  describe('Columns Mapping Configuration', () => {
    it('should provide the correct columns mapping', () => {
      const expectedColumnsMapping = [
        'itemProps.catalogNumber',
        'description',
        'itemProps.size',
        'itemProps.material',
        'itemProps.itemType',
        'itemProps.manufacturer',
        'itemProps.netPrice',
        'itemProps.priceQuantity',
        'itemProps.laborQuantity',
      ];
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));
      jest.spyOn(laborHelperService, 'getLaborDataField').mockImplementation((laborUnits: LaborUnits) => {
        return LaborCustomDataField.LaborHours;
      });
      const subject = TestBed.inject(ColumnFactory);
      let columnDataFields: string[];
      subject.getColumns(LaborUnits.TrimbleLabor).subscribe((result) => {
        columnDataFields = result.map((column) => column.dataField);
      });
      expect(columnDataFields).toEqual(expect.arrayContaining(expectedColumnsMapping));
    });
  });

  describe('Column heading translation', () => {
    const testCases = ColumnFactory.columns.map((column) => ({
      dataField: column.dataField,
      expectedHeading: column.dataField,
    }));
    testCases.forEach((testCase) => {
      it(`should provide translated column heading for column: ${testCase.dataField}`, () => {
        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of('')).mockReturnValue(of(testCase.dataField));

        jest.spyOn(laborHelperService, 'getLaborDataField').mockImplementation((laborUnits: LaborUnits) => {
          return LaborCustomDataField.LaborHours;
        });

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns(LaborUnits.TrimbleLabor).subscribe((result) => (columns = result));

        const actualHeading = columns.find((c) => c.dataField === testCase.dataField).caption;
        expect(actualHeading).toEqual(testCase.expectedHeading);
      });
    });
  });

  it(`should not leave active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns(LaborUnits.TrimbleLabor).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns(LaborUnits.TrimbleLabor).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });
});
