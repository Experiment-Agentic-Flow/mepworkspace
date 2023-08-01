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
import { GridColumn } from '@hcworkspace/shared/content/unified-search/ui';
import { featureScopeName } from '../../transloco.scope';

describe('SxuiColumnFactory', () => {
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

  [
    {
      dataField: 'catalogNumber',
      allowFiltering: false,
      allowSorting: true,
      caption: 'a',
    },
    {
      dataField: 'itemDescription',
      allowSorting: true,
      caption: 'b',
    },
    {
      dataField: 'size',
      allowFiltering: false,
      allowSorting: true,
      caption: 'c',
    },
    {
      dataField: 'itemType',
      allowFiltering: false,
      allowSorting: true,
      caption: 'd',
    },
    {
      dataField: 'manufacturerName',
      allowFiltering: false,
      allowSorting: true,
      caption: 'e',
    },
    {
      dataField: 'labor',
      allowFiltering: false,
      allowSorting: true,
      caption: 'f',
    },
    {
      dataField: 'priceQuantity',
      allowFiltering: false,
      allowSorting: true,
      caption: 'f',
    },
    {
      dataField: 'laborQuantity',
      allowFiltering: false,
      allowSorting: true,
      caption: 'f',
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
      let columns: GridColumn[];
      subject.getColumns().subscribe((result) => (columns = result));

      expect(columns).toEqual(jasmine.arrayContaining([jasmine.objectContaining(expectedColumn)]));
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
