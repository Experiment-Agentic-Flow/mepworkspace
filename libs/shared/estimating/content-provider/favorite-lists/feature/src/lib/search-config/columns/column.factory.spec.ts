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

describe('ColumnFactory', () => {
  beforeEach(() => {
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ColumnFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
