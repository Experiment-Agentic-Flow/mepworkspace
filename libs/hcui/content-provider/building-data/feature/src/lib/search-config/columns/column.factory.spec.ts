import { TestBed } from '@angular/core/testing';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { ColumnFactory } from './column.factory';
import { BehaviorSubject, of } from 'rxjs';
import { GridColumn } from '@hcworkspace/shared/content/unified-search/ui';
import { featureScopeName } from '../../transloco.scope';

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

  [
    {
      dataField: 'catalogueNumber',
      allowFiltering: true,
      allowSorting: true,
      caption: 'a',
    },
    {
      dataField: 'longDescription',
      allowSorting: true,
      caption: 'b',
    },
    {
      dataField: 'materialName',
      allowFiltering: true,
      allowSorting: true,
      caption: 'c',
    },
    {
      dataField: 'installType',
      allowFiltering: true,
      allowSorting: true,
      caption: 'd',
    },
    {
      dataField: 'product',
      allowFiltering: true,
      allowSorting: true,
      caption: 'e',
    },
    {
      dataField: 'manufacturerName',
      allowFiltering: true,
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
