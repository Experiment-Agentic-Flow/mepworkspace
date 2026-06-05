import { TestBed } from '@angular/core/testing';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, firstValueFrom } from 'rxjs';
import { AssembliesContentProvider } from './assemblies-content-provider';
import { TrimbleLibraryAssembliesContentProvider } from './trimble-library-assemblies-content-provider';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';

describe('TrimbleLibraryAssembliesContentProvider', () => {
  let subject: TrimbleLibraryAssembliesContentProvider;
  let assembliesContentProvider: AssembliesContentProvider;
  let estimateApi: EstimatesApi;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.getFlagStatus = () => signal(false);
    assembliesContentProvider = MockService(AssembliesContentProvider, {
      getContentDetails() {
        return EMPTY;
      },
      getAssemblySeededDetails() {
        return EMPTY;
      },
    });

    estimateApi = MockService(EstimatesApi);
    estimateApi.selectedEstimate$ = of({
      id: '1111',
    } as Estimate);
    estimateApi.laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);

    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, {
      updateContentItemsWithCustomProperties(contentItems, laborUnits) {
        return Promise.resolve(
          contentItems.map((item) => ({
            ...item,
          }))
        );
      },
    });

    TestBed.configureTestingModule({
      providers: [
        TrimbleLibraryAssembliesContentProvider,
        { provide: AssembliesContentProvider, useValue: assembliesContentProvider },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });

    subject = TestBed.inject(TrimbleLibraryAssembliesContentProvider);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should call get content details', async () => {
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];
    const contentItem: ContentItem = { itemId: assemblyId, children: children } as ContentItem;

    jest.spyOn(assembliesContentProvider, 'getContentDetails').mockReturnValue(of(contentItem));

    await firstValueFrom(subject.getContentDetails(assemblyId));

    expect(assembliesContentProvider.getContentDetails).toHaveBeenCalledWith(assemblyId);
  });

  it('should call get assembly seeded details when feature flag is enabled', async () => {
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];
    const contentItem: ContentItem = { itemId: assemblyId, children: children } as ContentItem;
    featureFlagsApi.getFlagStatus = () => signal(true);
    
    jest.spyOn(assembliesContentProvider, 'getAssemblySeededDetails').mockReturnValue(of(contentItem));

    await firstValueFrom(subject.getContentDetails(assemblyId));

    expect(assembliesContentProvider.getAssemblySeededDetails).toHaveBeenCalledWith(assemblyId);
  });

  it('should call updateContentItemsWithCustomProperties from trimble content explorer api', async () => {
    (estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>).next(LaborUnits.NECADifficult);
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];
    const contentItem: ContentItem = { itemId: assemblyId, children: children } as ContentItem;

    jest.spyOn(assembliesContentProvider, 'getContentDetails').mockReturnValue(of(contentItem));

    const updateSpy = jest.spyOn(trimbleContentExplorerApi, 'updateContentItemsWithCustomProperties').mockReturnValue(
      Promise.resolve(children)
    );

    await firstValueFrom(subject.getContentDetails('id-1'));

    expect(updateSpy).toHaveBeenCalledWith(children, LaborUnits.NECADifficult);
    expect(updateSpy).toHaveBeenCalledTimes(1);
  });

  it('should surface error when updateContentItemsWithCustomProperties rejects', async () => {
    (estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>).next(LaborUnits.NECADifficult);

    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];
    const contentItem: ContentItem = { itemId: assemblyId, children: children } as ContentItem;

    jest.spyOn(assembliesContentProvider, 'getContentDetails').mockReturnValue(of(contentItem));

    jest.spyOn(trimbleContentExplorerApi, 'updateContentItemsWithCustomProperties').mockReturnValue(
      Promise.reject(new Error('update failed'))
    );

    let threw = false;
    try {
      await firstValueFrom(subject.getContentDetails('id-1'));
    } catch {
      threw = true;
    }

    expect(threw).toBe(true);
  });
});
