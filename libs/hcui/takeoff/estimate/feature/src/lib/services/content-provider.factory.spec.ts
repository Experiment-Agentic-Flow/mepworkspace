import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  TrimbleLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('ContentProviderFactory ', () => {
  let mockItemLibraryContentProvider;
  let trimbleLibraryContentProvider: TrimbleLibraryContentProvider;
  
  beforeEach(() => {
    const itemLibraryContentProvider = {};
    const estimatesApi = {
      selectedEstimate$: of(<any>{}),
    };
    
    trimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider);

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryContentProvider },
        { provide: TrimbleLibraryContentProvider, useValue: trimbleLibraryContentProvider },
      ],
    });

    mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
    mockItemLibraryContentProvider.providerName = 'Item Library';
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  describe('contentProviders$', () => {
    it('should return the trimbleLibraryContentProvider and  itemLibraryProvider as Providers', () => {
      const trimbleLibraryContentProvider = TestBed.inject(TrimbleLibraryContentProvider);
      trimbleLibraryContentProvider.providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;

      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      itemLibraryContentProvider.providerKey = Catalog.ItemLibrary;

      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([trimbleLibraryContentProvider, itemLibraryContentProvider]);
    });
  });

  describe('favoritesContentProviders$', () => {
    it('should unsubscribe', () => {
      const subject = TestBed.inject(ContentProviderFactory);
      const unsubscribeSpy = jest.spyOn(subject.unsubscribe$, 'next');

      subject.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
