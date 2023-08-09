import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_CONFIG,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { SxSearchConfigFactory } from './sxui-search-config.factory';
import { ColumnFactory } from './columns/column.factory';
import {
  DiscoveryDataAccessConfig,
  DiscoverySearchAdapter,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {HttpClientTestingModule} from "@angular/common/http/testing";

describe('SxuiSearchConfigFactory', () => {
  beforeEach(() => {
    const config: DiscoveryDataAccessConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        SxSearchConfigFactory,
        { provide: DiscoverySearchAdapter, useFactory: () => MockService(DiscoverySearchAdapter) },
        { provide: DiscoveryDataAccessConfig, useFactory: () => config },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('Provider Details', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'building-data';
      const validTranslationKey = `providerName`;
      const transloco = TestBed.inject(TranslocoService);

      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), jasmine.anything())
        .and.returnValue(of(''))
        .withArgs(validTranslationKey, jasmine.anything(), jasmine.anything())
        .and.returnValue(of(expectedProviderName));

      const subject = TestBed.inject(SxSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfigs().subscribe((result) => (searchConfig = result[0]));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(SxSearchConfigFactory);
      subject.getSearchConfigs().subscribe((result) => (searchConfig = result[0]));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(SxSearchConfigFactory);
    subject.getSearchConfigs().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(SxSearchConfigFactory);
    subject.getSearchConfigs().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});
