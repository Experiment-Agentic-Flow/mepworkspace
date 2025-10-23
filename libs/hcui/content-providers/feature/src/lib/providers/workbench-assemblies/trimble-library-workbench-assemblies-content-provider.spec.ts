import { TestBed } from '@angular/core/testing';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { TrimbleLibraryWorkbenchAssembliesContentProvider } from './trimble-library-workbench-assemblies-content-provider';
import { WorkbenchAssembliesContentProvider } from './workbench-assemblies-content-provider';

describe('TrimbleLibraryWorkbenchAssembliesContentProvider', () => {
  let subject: TrimbleLibraryWorkbenchAssembliesContentProvider;
  let assembliesContentProvider: WorkbenchAssembliesContentProvider;
  let estimateApi: EstimatesApi;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;

  beforeEach(() => {
    assembliesContentProvider = MockService(WorkbenchAssembliesContentProvider, {
      getContentDetails() {
        return EMPTY;
      },
    });

    estimateApi = MockService(EstimatesApi);
    estimateApi.selectedEstimate$ = of({
      id: '1111',
    } as Estimate);
    spyOnAllFunctions(estimateApi);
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
        TrimbleLibraryWorkbenchAssembliesContentProvider,
        { provide: WorkbenchAssembliesContentProvider, useValue: assembliesContentProvider },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
      ],
    });

    subject = TestBed.inject(TrimbleLibraryWorkbenchAssembliesContentProvider);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should call get content details', (done) => {
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];
    const contentItem: ContentItem = { itemId: assemblyId, children: children } as ContentItem;

    spyOn(assembliesContentProvider, 'getContentDetails').and.returnValue(of(contentItem));

    subject.getContentDetails(assemblyId).subscribe((result) => {
      expect(assembliesContentProvider.getContentDetails).toHaveBeenCalledWith(assemblyId);
      done();
    });
  });

  it('should call updateContentItemsWithCustomProperties from trimble content explorer api', (done) => {
    (estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>).next(LaborUnits.NECADifficult);
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];
    const contentItem: ContentItem = { itemId: assemblyId, children: children } as ContentItem;

    spyOn(assembliesContentProvider, 'getContentDetails').and.returnValue(of(contentItem));

    spyOn(trimbleContentExplorerApi, 'updateContentItemsWithCustomProperties').and.returnValue(Promise.resolve([]));

    subject.getContentDetails('id-1').subscribe(() => {
      expect(trimbleContentExplorerApi.updateContentItemsWithCustomProperties).toHaveBeenCalledOnceWith(
        children,
        LaborUnits.NECADifficult
      );
      done();
    });
  });

  it('should catch error and reject Promise from updateContentItemsWithCustomProperties', (done) => {
    (estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>).next(LaborUnits.NECADifficult);

    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];
    const contentItem: ContentItem = { itemId: assemblyId, children: children } as ContentItem;

    spyOn(assembliesContentProvider, 'getContentDetails').and.returnValue(of(contentItem));

    spyOn(trimbleContentExplorerApi, 'updateContentItemsWithCustomProperties').and.rejectWith(new Error());
    
    const promiseSpy = spyOn(Promise, 'reject').and.callThrough();

    subject.getContentDetails('id-1').subscribe({
      error: (error) => {
        expect(promiseSpy).toHaveBeenCalled();
        done();
      },
    });
  });
});
