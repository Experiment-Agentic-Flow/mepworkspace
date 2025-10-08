import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  TrimbleLibraryAssembliesContentProvider,
  TrimbleLibraryContentProvider,
  TrimbleLibraryWorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';

describe('ContentProviderFactory ', () => {
  let mockItemLibraryContentProvider;
  let trimbleLibraryContentProvider: TrimbleLibraryContentProvider;
  let trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider;
  let trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider;
  const featureFlagsApiStub = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });

  beforeEach(() => {
    const itemLibraryContentProvider = {};
    const hvacRectangularProvider = {};
    const hvacRoundProvider = {};
    const estimateFacade = {
      selectedEstimate$: of(<any>{}),
    };
    const recommendedItemsContentProvider = {};

    trimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider);
    trimbleLibraryAssembliesContentProvider = MockService(TrimbleLibraryAssembliesContentProvider);
    trimbleLibraryWorkbenchAssembliesContentProvider = MockService(TrimbleLibraryWorkbenchAssembliesContentProvider);

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryContentProvider },
        { provide: TrimbleLibraryContentProvider, useValue: trimbleLibraryContentProvider },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: TrimbleLibraryAssembliesContentProvider, useValue: trimbleLibraryAssembliesContentProvider },
        {
          provide: TrimbleLibraryWorkbenchAssembliesContentProvider,
          useValue: trimbleLibraryWorkbenchAssembliesContentProvider,
        },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    });

    mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
    mockItemLibraryContentProvider.providerName = 'Item Library';
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  describe('libraryTakeoffProviders', () => {
    it('should return TrimbleLibraryContentProvider and Item Library Provider', (done) => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

      const subject = TestBed.inject(ContentProviderFactory);

      subject.libraryTakeoffProviders$.subscribe((configs) => {
        expect(configs).toEqual([trimbleLibraryContentProvider, mockItemLibraryContentProvider]);
        done();
      });
    });
  });

  describe('contentProviders$', () => {
    it('should return the trimbleLibraryContentProvider and  itemLibraryProvider as Providers', () => {
      const trimbleLibraryContentProvider = TestBed.inject(TrimbleLibraryContentProvider);
      trimbleLibraryContentProvider.providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;

      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      itemLibraryContentProvider.providerKey = Catalog.ItemLibrary;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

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
