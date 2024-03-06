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
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';

describe('ColumnFactory', () => {
  beforeEach(() => {
    const stateService = MockService(StateService);
    stateService.isUKLicense$ = new BehaviorSubject(false);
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
        { provide: StateService, useFactory: () => stateService },
      ],
    });
  });

  describe('UK Configuration', () => {
    const columnsUK = ColumnFactory.columns
      .filter((column) => !['material', 'itemType'].includes(column.dataField))
      .map((column) => ({ ...column, caption: '' }));

    it(`should provide the correct column definition`, () => {
      const transloco = TestBed.inject(TranslocoService);
      const stateService = TestBed.inject(StateService);
      stateService.isUKLicense$ = new BehaviorSubject(true);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns(undefined).subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining(columnsUK));
    });
  });

  describe('NA Elec Configuration', () => {
    const columnsElecNA = ColumnFactory.columns
      .filter((column) => !['material'].includes(column.dataField))
      .map((column) => ({ ...column, caption: '' }));

    it(`should provide the correct column definition`, () => {
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns(DiscriminatorIndustry.Electrical).subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining(columnsElecNA));
    });
  });

  describe('NA Mech Configuration', () => {
    const columnsMechNA = ColumnFactory.columns.map((column) => ({ ...column, caption: '' }));

    it(`should provide the correct column definition`, () => {
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns(undefined).subscribe((result) => (columns = result));

      expect(columns).toEqual(expect.arrayContaining(columnsMechNA));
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
        subject.getColumns(undefined).subscribe((result) => (columns = result));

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
    subject.getColumns(DiscriminatorIndustry.Electrical).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns(DiscriminatorIndustry.Electrical).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });
});
