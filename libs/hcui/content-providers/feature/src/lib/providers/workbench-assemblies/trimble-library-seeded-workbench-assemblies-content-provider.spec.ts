import { TestBed } from '@angular/core/testing';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import {
  SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { WorkbenchAssemblyContentItemMapper } from '../../utils/workbench-assembly-content-item-mapper';
import { TrimbleLibrarySeededWorkbenchAssembliesContentProvider } from './trimble-library-seeded-workbench-assemblies-content-provider';

describe('TrimbleLibrarySeededWorkbenchAssembliesContentProvider', () => {
  let subject: TrimbleLibrarySeededWorkbenchAssembliesContentProvider;
  let assemblyLibrarySearchService: AssemblyLibrarySearchService;
  let workbenchAssemblyContentItemMapper: WorkbenchAssemblyContentItemMapper;
  let estimateApi: EstimatesApi;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let translocoService: TranslocoService;
  let toastService: MepToastService;

  beforeEach(() => {
    assemblyLibrarySearchService = MockService(AssemblyLibrarySearchService, {
      getAssemblySeededDetails() {
        return of({});
      },
    });

    workbenchAssemblyContentItemMapper = MockService(WorkbenchAssemblyContentItemMapper, {
      mapAssemblyDetailsToContentItem() {
        return { itemId: 'mapped-item-id', children: [] } as ContentItem;
      },
    });

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockReturnValue('takeoff.assemblyLibraryUnavailable' as any);

    toastService = MockService(MepToastService, {
      error() {},
    });

    estimateApi = MockService(EstimatesApi);
    estimateApi.selectedEstimate$ = of({ id: '1111' } as Estimate);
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
        TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
        { provide: AssemblyLibrarySearchService, useValue: assemblyLibrarySearchService },
        { provide: WorkbenchAssemblyContentItemMapper, useValue: workbenchAssemblyContentItemMapper },
        { provide: TranslocoService, useValue: translocoService },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: MepToastService, useValue: toastService },
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
      ],
    });

    subject = TestBed.inject(TrimbleLibrarySeededWorkbenchAssembliesContentProvider);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should declare the seeded workbench provider key', () => {
    expect(subject.providerKey).toEqual(SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
  });

  it('should call getAssemblySeededDetails with the assembly id', (done) => {
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];

    jest.spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails').mockReturnValue(of({}));
    jest
      .spyOn(workbenchAssemblyContentItemMapper, 'mapAssemblyDetailsToContentItem')
      .mockReturnValue({ itemId: assemblyId, children } as ContentItem);

    subject.getContentDetails(assemblyId).subscribe(() => {
      expect(assemblyLibrarySearchService.getAssemblySeededDetails).toHaveBeenCalledWith(assemblyId);
      done();
    });
  });

  it('should map seeded assembly details to a content item', (done) => {
    const assemblyId = 'seeded-id';
    const laborUnits$ = estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>;
    laborUnits$.next(LaborUnits.NECADifficult);

    const seededAssembly = { assemblyId: 'seeded-id' };
    const mappedContentItem = { itemId: 'mapped-seeded-id', children: [] } as ContentItem;

    jest.spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails').mockReturnValue(of(seededAssembly));
    jest
      .spyOn(workbenchAssemblyContentItemMapper, 'mapAssemblyDetailsToContentItem')
      .mockReturnValue(mappedContentItem);

    subject.getContentDetails(assemblyId).subscribe(() => {
      expect(workbenchAssemblyContentItemMapper.mapAssemblyDetailsToContentItem).toHaveBeenCalledWith(
        assemblyId,
        seededAssembly,
        WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
        LaborUnits.NECADifficult
      );
      done();
    });
  });

  it('should call updateContentItemsWithCustomProperties from trimble content explorer api', (done) => {
    (estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>).next(LaborUnits.NECADifficult);
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];

    jest.spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails').mockReturnValue(of({}));
    jest
      .spyOn(workbenchAssemblyContentItemMapper, 'mapAssemblyDetailsToContentItem')
      .mockReturnValue({ itemId: assemblyId, children } as ContentItem);
    jest
      .spyOn(trimbleContentExplorerApi, 'updateContentItemsWithCustomProperties')
      .mockReturnValue(Promise.resolve([]));

    subject.getContentDetails('id-1').subscribe(() => {
      expect(trimbleContentExplorerApi.updateContentItemsWithCustomProperties.mock.calls).toEqual([
        [children, LaborUnits.NECADifficult],
      ]);
      done();
    });
  });

  it('should show a toast and propagate error when seeded assembly details fail to load', (done) => {
    const expectedError = new Error('seeded-load-failed');

    jest
      .spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails')
      .mockReturnValue(throwError(() => expectedError));
    (translocoService.translate as jest.Mock).mockReturnValue('translated-unavailable-message' as any);
    jest.spyOn(toastService, 'error');

    subject.getContentDetails('seeded-id').subscribe({
      next: () => {
        fail('Expected an error, but got success.');
      },
      error: (error) => {
        expect(translocoService.translate).toHaveBeenCalledWith('takeoff.assemblyLibraryUnavailable');
        expect(toastService.error).toHaveBeenCalledWith('', 'toastError', 5000, ['translated-unavailable-message']);
        expect(error).toBe(expectedError);
        done();
      },
    });
  });

  it('should catch error and reject Promise from updateContentItemsWithCustomProperties', (done) => {
    (estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>).next(LaborUnits.NECADifficult);
    const assemblyId = 'test-assembly-id';
    const children = [{ itemId: 'child-1' } as ContentItem];

    jest.spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails').mockReturnValue(of({}));
    jest
      .spyOn(workbenchAssemblyContentItemMapper, 'mapAssemblyDetailsToContentItem')
      .mockReturnValue({ itemId: assemblyId, children } as ContentItem);
    jest.spyOn(trimbleContentExplorerApi, 'updateContentItemsWithCustomProperties').mockRejectedValue(new Error());

    const promiseSpy = jest.spyOn(Promise, 'reject');

    subject.getContentDetails('id-1').subscribe({
      error: () => {
        expect(promiseSpy).toHaveBeenCalled();
        done();
      },
    });
  });
});
