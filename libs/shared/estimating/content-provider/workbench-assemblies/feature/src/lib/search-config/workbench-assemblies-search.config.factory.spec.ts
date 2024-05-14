import { TestBed } from '@angular/core/testing';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { WorkbenchAssembliesSearchConfigFactory } from './workbench-assemblies-search-config.factory';
import { AssemblyLibrarySearchAdapterFactory } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '../application-services/state.service';


describe('WorkbenchAssembliesSearchConfigFactory', () => {
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      featureFlag_CT_TrimbleCreatorReplacement$: EMPTY,
    });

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
        WorkbenchAssembliesSearchConfigFactory,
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
        { provide: StateService, useValue: stateService }
      ],
    });
  });

  describe('Provider Details', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'Assembly Library';
      const validTranslationKey = `providerName`;
      const transloco = TestBed.inject(TranslocoService);

      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), jasmine.anything())
        .and.returnValue(of(''))
        .withArgs(validTranslationKey, jasmine.anything(), jasmine.anything())
        .and.returnValue(of(expectedProviderName));

      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject
        .getSearchConfig(DiscriminatorIndustry.Electrical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it('should return configuration with the provider key', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject
        .getSearchConfig(DiscriminatorIndustry.Mechanical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual(WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
    });

    it('should return configuration with search adapter', () => {
      let searchConfig: ContentSearchProviderConfig;
      const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
      spyOn(assemblyLibrarySearchAdapterFactory, 'createAdapter')
        .withArgs(DiscriminatorIndustry.Mechanical)
        .and.returnValue(<any>{});
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject
        .getSearchConfig(DiscriminatorIndustry.Mechanical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.searchAdapter).toEqual(<any>{});
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      subject
        .getSearchConfig(DiscriminatorIndustry.Mechanical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
    subject.getSearchConfig(DiscriminatorIndustry.Electrical).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
    subject.getSearchConfig(DiscriminatorIndustry.Mechanical).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});
