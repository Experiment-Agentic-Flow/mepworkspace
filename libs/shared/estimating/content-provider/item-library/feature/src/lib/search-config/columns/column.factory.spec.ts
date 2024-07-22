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
    let expectedNewColumns = (laborUnits) => ColumnFactory.newColumns.map((column) => {

      let laborColumn = '';
      switch (laborUnits) {
        case LaborUnits.Labor3:
          laborColumn = LaborCustomDataField.labor3Hours;
          break;
        case LaborUnits.Labor2:
          laborColumn = LaborCustomDataField.labor2Hours
          break;
        case LaborUnits.TrimbleLabor:
          laborColumn = LaborCustomDataField.laborHours;
          break;
        case LaborUnits.NECANormal:
          laborColumn = LaborCustomDataField.necaLaborNormal;
          break;
        case LaborUnits.NECADifficult:
          laborColumn = LaborCustomDataField.necaLaborDifficult
          break;
        case LaborUnits.NECAVeryDifficult:
          laborColumn = LaborCustomDataField.necaLaborVeryDifficult;
          break;
        default:
          laborColumn = '';
          break;
      }
      if (column.dataField === laborColumn && laborColumn !== '') {
        return { ...column, caption: '', visible: true };
      } else if (column.dataField === LaborCustomDataField.laborHours && laborColumn === '') {
        return { ...column, visible: true, dataField: '', caption: '' };
      }
      return { ...column, caption: '' }
    });


    [LaborUnits.TrimbleLabor, LaborUnits.Labor2, LaborUnits.Labor3, LaborUnits.NECANormal, LaborUnits.NECADifficult, LaborUnits.NECAVeryDifficult].forEach((laborUnit) => {
      it(`should provide the correct column definition  - ${laborUnit}`, () => {
        const transloco = TestBed.inject(TranslocoService);

        jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getNewColumns(laborUnit).subscribe((result) => (columns = result));

        expect(columns).toEqual(expect.arrayContaining(expectedNewColumns(laborUnit)));
      });
    });

    it(`should provide the correct column definition`, () => {
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getNewColumns('').subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining(expectedNewColumns('')));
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
