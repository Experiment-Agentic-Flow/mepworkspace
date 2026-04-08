import { TestBed } from '@angular/core/testing';
import { AssemblyLibrarySearchAdapterFactory } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { WorkbenchAssembliesSearchConfigFactory } from './workbench-assemblies-search-config.factory';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { DesignationColumnsFactory } from './columns/designation-columns/designation-columns.factory';
import { DetailsColumnsFactory } from './columns/details-columns/details-columns.factory';

describe('WorkbenchAssembliesSearchConfigFactory', () => {
  let featureFlagsApi: FeatureFlagsApi;
  featureFlagsApi = MockService(FeatureFlagsApi);
  featureFlagsApi.getFlagStatus = () => signal(false);

  beforeEach(() => {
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
        WorkbenchAssembliesSearchConfigFactory,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        {
          provide: AssemblyLibrarySearchAdapterFactory,
          useFactory: () => MockService(AssemblyLibrarySearchAdapterFactory),
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  describe('Provider Details', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'Assembly Library';
      const validTranslationKey = `providerName`;
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockImplementation((arg1, arg2, arg3) => {
        if (arg1 === validTranslationKey) {
          return of(expectedProviderName);
        }
        return of('');
      });

      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it('should return configuration with the provider key', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual(WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
    });

    it('should return configuration with search adapter', () => {
      let searchConfig: ContentSearchProviderConfig;
      const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
      jest.spyOn(assemblyLibrarySearchAdapterFactory, 'createAdapter').mockReturnValue(<any>{});
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.searchAdapter).toEqual(<any>{});
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });

    it('should return configuration with the supported details columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(DetailsColumnsFactory);
      jest.spyOn(columnFactory, 'getAssemblyColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.detailsOptions.columns).toEqual(expectedColumns);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
    subject.getSearchConfig().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
    subject.getSearchConfig().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });

  describe('Provider Details for Designations', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'Designations';
      const validTranslationKey = `designationProviderName`;
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockImplementation((arg1, arg2, arg3) => {
        if (arg1 === validTranslationKey) {
          return of(expectedProviderName);
        }
        return of('');
      });

      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getDesignationsSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it('should return configuration with the provider key', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getDesignationsSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual(WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
    });

    it('should return configuration with search adapter', () => {
      let searchConfig: ContentSearchProviderConfig;
      const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
      jest.spyOn(assemblyLibrarySearchAdapterFactory, 'createDesignationsAdapter').mockReturnValue(<any>{});
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getDesignationsSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.searchAdapter).toEqual(<any>{});
    });
  });

  describe('Column Configuration for Designations', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(DesignationColumnsFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getDesignationsSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });

    it('should return configuration with the supported details columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(DetailsColumnsFactory);
      jest.spyOn(columnFactory, 'getDesignationColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getDesignationsSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.detailsOptions.columns).toEqual(expectedColumns);
    });
  });

  it(`getDesignationsSearchConfig should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
    subject.getDesignationsSearchConfig().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`getDesignationsSearchConfig should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
    subject.getDesignationsSearchConfig().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });

  describe('User Defined Order Configuration', () => {
    it('should create search adapter with order key when user defined order feature is enabled', () => {
      const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
      jest.spyOn(assemblyLibrarySearchAdapterFactory, 'createAdapter');
      featureFlagsApi.getFlagStatus = () => signal(true);
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSearchConfig().subscribe();

      expect(assemblyLibrarySearchAdapterFactory.createAdapter).toHaveBeenCalledWith('orderKey');
    });

    it('should create designations search adapter with order key when user defined order feature is enabled', () => {
      const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
      jest.spyOn(assemblyLibrarySearchAdapterFactory, 'createDesignationsAdapter');
      featureFlagsApi.getFlagStatus = () => signal(true);
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getDesignationsSearchConfig().subscribe();

      expect(assemblyLibrarySearchAdapterFactory.createDesignationsAdapter).toHaveBeenCalledWith('orderKey');
    });

    it('should create specialized assemblies search adapter with order key when user defined order feature is enabled', () => {
      const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
      jest.spyOn(assemblyLibrarySearchAdapterFactory, 'createSpecializedAssemblyAdapter');
      featureFlagsApi.getFlagStatus = () => signal(true);
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSpecializedAssembliesSearchConfig().subscribe();

      expect(assemblyLibrarySearchAdapterFactory.createSpecializedAssemblyAdapter).toHaveBeenCalledWith('orderKey');
    });
  });

  describe('Provider Details for Specialized Assemblies', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'Specialized Assemblies';
      const validTranslationKey = `specializedAssemblyProviderName`;
      const transloco = TestBed.inject(TranslocoService);

      jest.spyOn(transloco, 'selectTranslate').mockImplementation((arg1, arg2, arg3) => {
        if (arg1 === validTranslationKey) {
          return of(expectedProviderName);
        }
        return of('');
      });

      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSpecializedAssembliesSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it('should return configuration with the provider key', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSpecializedAssembliesSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual(SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
    });

    it('should return configuration with search adapter', () => {
      let searchConfig: ContentSearchProviderConfig;
      const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
      jest.spyOn(assemblyLibrarySearchAdapterFactory, 'createSpecializedAssemblyAdapter').mockReturnValue(<any>{});
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSpecializedAssembliesSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.searchAdapter).toEqual(<any>{});
    });
  });

  describe('Column Configuration for Specialized Assemblies', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSpecializedAssembliesSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });

    it('should return configuration with the supported details columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(DetailsColumnsFactory);
      jest.spyOn(columnFactory, 'getAssemblyColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject.getSpecializedAssembliesSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.detailsOptions.columns).toEqual(expectedColumns);
    });
  });
});
