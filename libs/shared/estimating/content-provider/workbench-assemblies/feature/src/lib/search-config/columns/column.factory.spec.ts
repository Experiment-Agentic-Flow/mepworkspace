import { TestBed } from '@angular/core/testing';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { ColumnFactory } from './column.factory';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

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

  describe('Column heading translation', () => {
    const testCases = ColumnFactory.columns.map((column) => ({
      dataField: column.dataField,
      expectedHeading: column.dataField,
    }));
    testCases.forEach((testCase) => {
      it(`should provide translated column heading for column: ${testCase.dataField}`, () => {
        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate')
        .mockImplementation((arg1, arg2, arg3) => {
          if (arg1 === `columns.${testCase.dataField}` && arg2 !== undefined && arg3 === undefined) {
            return of(testCase.dataField);
          } else if (arg2 !== undefined && arg3 === undefined) {
            return of('');
          }
        });

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));

        const actualHeading = columns.find((c) => c.dataField === testCase.dataField).caption;
        expect(actualHeading).toEqual(testCase.expectedHeading);
      });

      it(`should provide translated column heading for designationColumns: ${testCase.dataField}`, () => {
        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate')
        .mockImplementation((arg1, arg2, arg3) => {
          if (arg1 === `designationColumns.${testCase.dataField}` && arg2 !== undefined && arg3 === undefined) {
            return of(testCase.dataField);
          } else if (arg2 !== undefined && arg3 === undefined) {
            return of('');
          }
        });

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getDesignationColumns().subscribe((result) => (columns = result));

        const actualHeading = columns.find((c) => c.dataField === testCase.dataField).caption;
        expect(actualHeading).toEqual(testCase.expectedHeading);
      });
    });
  });

  describe('Columns', () => {
    it(`should always show all columns`, () => {
      const subject = TestBed.inject(ColumnFactory);

      expect(subject.providerColumns.length).toEqual(1);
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

  it(`should not leave active translation subscriptions for designations`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ColumnFactory);
    subject.getDesignationColumns().subscribe();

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

  it(`should lazily load translations for the current feature scope for designations`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getDesignationColumns().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });
});
