import { TestBed } from '@angular/core/testing';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { ColumnFactory } from './column.factory';
import { BehaviorSubject, of } from 'rxjs';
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
          },
        }),
      ],
      providers: [ColumnFactory, { provide: TRANSLOCO_SCOPE, useFactory: () => scopes }],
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
    },
    {
      dataField: 'itemType',
      caption: 'd',
    },
    {
      dataField: 'manufacturerName',
      caption: 'e',
    },
    {
      dataField: 'unitPrice',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      caption: 'e',
    },
    {
      dataField: 'laborHours',
      cellTemplate: 'precisionThreeCell',
      caption: 'f',
    },
    {
      dataField: 'priceQuantity',
      caption: 'g',
    },
    {
      dataField: 'installationType',
      caption: 'h',
    },
  ].forEach((expectedColumn) => {
    it(`should provide the component column ${expectedColumn.dataField} definition including a translated caption`, () => {
      const validTranslationKey = `columns.${expectedColumn.dataField}`;
      const transloco = TestBed.inject(TranslocoService);

      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), undefined)
        .and.returnValue(of(''))
        .withArgs(validTranslationKey, jasmine.anything(), undefined)
        .and.returnValue(of(expectedColumn.caption));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns(false).subscribe((result) => (columns = result));

      expect(columns).toEqual(jasmine.arrayContaining([jasmine.objectContaining(expectedColumn)]));
    });
  });

  [
    { dataField: 'material', caption: 'material' },
    { dataField: 'color', caption: 'color' },
    { dataField: 'finish', caption: 'finish' },
  ].forEach((expectedColumn) => {
    it(`should provide the extended component column ${expectedColumn.dataField} definition including a translated caption`, () => {
      const validTranslationKey = `columns.${expectedColumn.dataField}`;
      const transloco = TestBed.inject(TranslocoService);

      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), undefined)
        .and.returnValue(of(''))
        .withArgs(validTranslationKey, jasmine.anything(), undefined)
        .and.returnValue(of(expectedColumn.caption));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns(true).subscribe((result) => (columns = result));

      expect(columns).toEqual(jasmine.arrayContaining([jasmine.objectContaining(expectedColumn)]));
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns(false).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns(false).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});
