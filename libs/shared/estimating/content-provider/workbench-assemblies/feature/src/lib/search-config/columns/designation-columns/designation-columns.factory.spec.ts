import { TestBed } from '@angular/core/testing';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { DesignationColumnsFactory } from './designation-columns.factory';
import { featureScopeName } from '../../../transloco.scope';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

describe('DesignationColumnsFactory', () => {
  beforeEach(() => {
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
      providers: [DesignationColumnsFactory, { provide: TRANSLOCO_SCOPE, useFactory: () => scopes }],
    });
  });

  describe('Column heading translation', () => {
    const testCases = [
      {
        dataField: 'key',
        expectedHeading: 'key',
      },
      {
        dataField: 'name',
        expectedHeading: 'name',
      },
      {
        dataField: 'assemblyType',
        expectedHeading: 'assemblyType',
      },
    ];
    testCases.forEach((testCase) => {
      it(`should provide translated column heading for column: ${testCase.dataField}`, () => {
        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate').mockImplementation((arg1, arg2, arg3) => {
          if (arg1 === `designation.columns.${testCase.dataField}` && arg2 !== undefined && arg3 === undefined) {
            return of(testCase.dataField);
          } else if (arg2 !== undefined && arg3 === undefined) {
            return of('');
          }
        });

        const subject = TestBed.inject(DesignationColumnsFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));

        const actualHeading = columns.find((c) => c.dataField === testCase.dataField).caption;
        expect(actualHeading).toEqual(testCase.expectedHeading);
      });
    });
  });

  describe('Assembly Type translation', () => {
    const testCases = [
      {
        assemblyType: 'C',
        expectedTranslation: 'count',
      },
      {
        assemblyType: 'L',
        expectedTranslation: 'length',
      },
      {
        assemblyType: 'LnC',
        expectedTranslation: 'countAndLength',
      },
    ];
    testCases.forEach((testCase) => {
      it(`should provide translated assemblyType: ${testCase.assemblyType}`, () => {
        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'translate').mockImplementation((arg1) => {
          if (arg1 === `${featureScopeName}.designation.assemblyType.${testCase.expectedTranslation}`) {
            return testCase.expectedTranslation;
          }

          return '';
        });

        const subject = TestBed.inject(DesignationColumnsFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));

        expect(columns[2].customizeText({ value: testCase.assemblyType })).toEqual(testCase.expectedTranslation);
      });
    });
  });

  it(`should not leave active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(DesignationColumnsFactory);
    subject.getColumns().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(DesignationColumnsFactory);
    subject.getColumns().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });
});
