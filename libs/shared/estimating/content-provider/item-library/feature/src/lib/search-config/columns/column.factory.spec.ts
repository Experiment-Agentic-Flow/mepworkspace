import { TestBed } from '@angular/core/testing';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { ColumnFactory } from './column.factory';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborCustomDataField } from '../../utils/labor-custom-data-field';

describe('ColumnFactory', () => {
  beforeEach(() => {
    const scopes = [];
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
        ColumnFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
      ],
    });
  });

  describe('Columns Configuration', () => {
    const expectedColumns = ColumnFactory.columns.map((column) => ({ ...column, caption: '' }));

    it(`should provide the correct column definition`, () => {
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining(expectedColumns));
    });

    it('should contain currency for price column', () => {
      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));

      const columnConfiguration = columns.find((c) => c.caption === 'columns.price');
      expect(columnConfiguration.headerCellTemplate).toEqual('currencyHeaderCell');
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

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));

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
    subject.getColumns().subscribe();

    expect(translateSubject.observers.length).toBe(0);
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

  describe(' New columns Configuration', () => {

    const expectedLabor1Columns = ColumnFactory.newColumns.map((column) => (column.dataField === LaborCustomDataField.laborHours ? { ...column, caption: '', visible: true } : { ...column, caption: '' }));
    const expectedLabor2Columns = ColumnFactory.newColumns.map((column) => (column.dataField === LaborCustomDataField.labor2Hours ? { ...column, caption: '', visible: true } : { ...column, caption: '' }));
    const expectedLabor3Columns = ColumnFactory.newColumns.map((column) => (column.dataField === LaborCustomDataField.labor3Hours ? { ...column, caption: '', visible: true } : { ...column, caption: '' }));
    const expectedNoLaborColumns = expectedLabor1Columns.map((column) => (column.dataField === LaborCustomDataField.laborHours ? { ...column, dataField: '' } : { ...column, caption: '' }));

    [{ laborUnit: LaborUnits.TrimbleLabor, expectedColumn: expectedLabor1Columns },
    { laborUnit: LaborUnits.Labor2, expectedColumn: expectedLabor2Columns },
    { laborUnit: LaborUnits.Labor3, expectedColumn: expectedLabor3Columns }]
      .forEach((testCase) => {
        it(`should provide the correct column definition  - ${testCase.laborUnit}`, () => {
          const transloco = TestBed.inject(TranslocoService);

          jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

          const subject = TestBed.inject(ColumnFactory);
          let columns: MEPColumnOptions[];
          subject.getNewColumns(testCase.laborUnit).subscribe((result) => (columns = result));

          expect(columns).toEqual(expect.arrayContaining(testCase.expectedColumn));
        });
      });

    it(`should provide the correct column definition when labor is not found in supported labor columns `, () => {
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getNewColumns(LaborUnits.NECADifficult).subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining(expectedNoLaborColumns));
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

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getNewColumns(LaborUnits.TrimbleLabor).subscribe((result) => (columns = result));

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
    subject.getNewColumns(LaborUnits.TrimbleLabor).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getNewColumns(LaborUnits.TrimbleLabor).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });
});
