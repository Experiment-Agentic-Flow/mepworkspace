import { TestBed } from '@angular/core/testing';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ColumnFactory } from './column.factory';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { StateService } from '../../application-services/state.service';

describe('ColumnFactory', () => {
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      featureFlag_CT_TrimbleCreatorReplacement$: of(false),
    });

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
        { provide: StateService, useValue: stateService }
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
        spyOn(transloco, 'selectTranslate')
          .withArgs(jasmine.anything(), jasmine.anything(), undefined)
          .and.returnValue(of(''))
          .withArgs(`columns.${testCase.dataField}`, jasmine.anything(), undefined)
          .and.returnValue(of(testCase.dataField));

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));

        const actualHeading = columns.find((c) => c.dataField === testCase.dataField).caption;
        expect(actualHeading).toEqual(testCase.expectedHeading);
      });
    });
  });

  describe('Columns', () => {
    const testCases = [{ ff: false, length: 2 }, { ff: true, length: 1 }];
    testCases.forEach((testCase) => {
      it(`should show columns when featureFlag is: ${testCase}`, () => {
        stateService.featureFlag_CT_TrimbleCreatorReplacement$ = of(testCase.ff);
        const subject = TestBed.inject(ColumnFactory);

        expect(subject.providerColumns.length).toEqual(testCase.length);
      });
    });

    // it('should set featureFlag', () => {
    //   const subject = TestBed.inject(ColumnFactory);
    //   subject.lifeatureFlag_CT_TrimbleCreatorReplacement = testCase.ff;
    //   expect(subject.providerColumns.length).toEqual(testCase.length);
    // });

  });

  it(`should not leave active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});
