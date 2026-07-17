import { TestBed } from '@angular/core/testing';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { ColumnFactory } from './column.factory';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';

describe('ColumnFactory', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    const scopes = [];
    const stateService = MockService(StateService, { isUKLicense$: of(false) });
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
      providers: [
        ColumnFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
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
        caption: 'installType',
        dataField: 'itemProps.installationType',
        expectedHeading: 'Installation Type',
      },
      {
        caption: 'itemType',
        dataField: 'itemProps.itemType',
        expectedHeading: 'Item Type',
      },
      {
        caption: 'material',
        dataField: 'itemProps.material',
        expectedHeading: 'Material',
      },
      {
        caption: 'color',
        dataField: 'itemProps.color',
        expectedHeading: 'Color',
      },
      {
        caption: 'finish',
        dataField: 'itemProps.finish',
        expectedHeading: 'Finish',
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
        const translocoSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(testCase.expectedHeading));

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];

        // Act
        subject.getColumns().subscribe((result) => (columns = result));

        // Assert
        const actualHeading = columns.find((c) => c.dataField === testCase.dataField).caption;
        expect(actualHeading).toEqual(testCase.expectedHeading);
        expect(translocoSpy).toHaveBeenCalledWith(`columns.${testCase.caption}`, expect.anything(), undefined);
      });
    });
  });

  describe('Source translation', () => {
    [...Object.values(Catalog)].forEach((source) => {
      it(`should show translated source text`, () => {
        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));
        jest
          .spyOn(transloco, 'translate')
          .mockImplementation((key) => (key === `${featureScopeName}.source.${source}` ? source : null));

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];

        // Act
        subject.getColumns().subscribe((result) => (columns = result));

        // Assert
        const sourceColumn = columns.find((c) => c.dataField === 'source');
        const sourceValue = (sourceColumn.calculateDisplayValue as any)({ source });
        expect(sourceValue).toEqual(source);
      });
    });

    it(`should show translated source as luckins when source is TopazComponent and UK License is enabled`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.isUKLicense$ = of(true);
      const transloco = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(transloco, 'translate').mockReturnValue('Luckins');
      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];

      // Act
      subject.getColumns().subscribe((result) => (columns = result));

      // Assert
      const sourceColumn = columns.find((c) => c.dataField === 'source');
      const sourceValue = (sourceColumn.calculateDisplayValue as any)({ source: Catalog.TopazComponent });
      expect(sourceValue).toEqual('Luckins');
      expect(translocoSpy).toHaveBeenCalledWith(`${featureScopeName}.source.${Catalog.Luckins}`);
    });

    it(`should not translate source text if its not part of catalog`, () => {
      const transloco = TestBed.inject(TranslocoService);
      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];

      // Act
      subject.getColumns().subscribe((result) => (columns = result));

      // Assert
      const sourceColumn = columns.find((c) => c.dataField === 'source');
      const sourceValue = (sourceColumn.calculateDisplayValue as any)({ source: 'unknown catalog' });
      expect(sourceValue).toEqual('unknown catalog');
    });
  });

  it(`should not leave active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());
    const subject = TestBed.inject(ColumnFactory);

    // Act
    subject.getColumns().subscribe();

    // Assert
    expect(translateSubject.observed).toBeFalse();
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));
    const subject = TestBed.inject(ColumnFactory);

    // Act
    subject.getColumns().subscribe();

    // Assert
    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });
});
