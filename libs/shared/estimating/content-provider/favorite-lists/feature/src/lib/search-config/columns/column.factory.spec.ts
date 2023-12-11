import { TestBed } from '@angular/core/testing';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_CONFIG,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { ColumnFactory } from './column.factory';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';

describe('ColumnFactory', () => {
  beforeEach(() => {
    const scopes = [];
    const stateService = MockService(StateService, { isUKLicense$: of(false) });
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateService },
      ],
    });
  });

  describe('Column heading translation', () => {
    [
      {
        caption: 'catalogNumber',
        dataField: 'itemProps.catalogNumber',
        expectedHeading: 'Catalog Number',
      },
      {
        caption: 'description',
        dataField: 'description',
        expectedHeading: 'Description',
      },
      {
        caption: 'size',
        dataField: 'itemProps.size',
        expectedHeading: 'Size',
      },
      {
        caption: 'itemType',
        dataField: 'itemProps.itemType',
        expectedHeading: 'Item Type',
      },
      {
        caption: 'manufacturerName',
        dataField: 'itemProps.manufacturerName',
        expectedHeading: 'Manufacturer Name',
      },
      {
        caption: 'source',
        dataField: 'source',
        expectedHeading: 'Source',
      },
    ].forEach((testCase) => {
      it(`should provide translated column heading for column: ${testCase.caption}`, () => {
        const transloco = TestBed.inject(TranslocoService);
        spyOn(transloco, 'selectTranslate')
          .withArgs(jasmine.anything(), jasmine.anything(), undefined)
          .and.returnValue(of(''))
          .withArgs(`columns.${testCase.caption}`, jasmine.anything(), undefined)
          .and.returnValue(of(testCase.expectedHeading));

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));

        const actualHeading = columns.find((c) => c.dataField === testCase.dataField).caption;
        expect(actualHeading).toEqual(testCase.expectedHeading);
      });
    });
  });

  describe('Source translation', () => {
    [...Object.values(Catalog)].forEach((source) => {
      it(`should show translated source text`, () => {
        const transloco = TestBed.inject(TranslocoService);
        spyOn(transloco, 'selectTranslate')
          .withArgs(jasmine.anything(), jasmine.anything(), undefined)
          .and.returnValue(of(''));
        spyOn(transloco, 'translate').withArgs(`${featureScopeName}.source.${source}`).and.returnValue(source);

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));
        const sourceColumn = columns.find((c) => c.dataField === 'source');
        const sourceValue = (sourceColumn.calculateDisplayValue as any)({ source });

        expect(sourceValue).toEqual(source);
      });
    });

    it(`should show translated source as luckins when source is TopazComponent and UK License is enabled`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.isUKLicense$ = of(true);
      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), undefined)
        .and.returnValue(of(''));
      spyOn(transloco, 'translate')
        .withArgs(`${featureScopeName}.source.${Catalog.Luckins}`)
        .and.returnValue('Luckins');

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));
      const sourceColumn = columns.find((c) => c.dataField === 'source');
      const sourceValue = (sourceColumn.calculateDisplayValue as any)({ source: Catalog.TopazComponent });

      expect(sourceValue).toEqual('Luckins');
    });

    it(`should not translate source text if its not part of catalog`, () => {
      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), undefined)
        .and.returnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));
      const sourceColumn = columns.find((c) => c.dataField === 'source');
      const sourceValue = (sourceColumn.calculateDisplayValue as any)({ source: 'unknown catalog' });

      expect(sourceValue).toEqual('unknown catalog');
    });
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
