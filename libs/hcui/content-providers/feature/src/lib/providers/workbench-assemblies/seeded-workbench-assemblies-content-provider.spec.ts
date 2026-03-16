import { TestBed } from '@angular/core/testing';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import {
  SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { WorkbenchAssemblyContentItemMapper } from '../../utils/workbench-assembly-content-item-mapper';
import { SeededWorkbenchAssembliesContentProvider } from './seeded-workbench-assemblies-content-provider';

describe('SeededWorkbenchAssembliesContentProvider', () => {
  let subject: SeededWorkbenchAssembliesContentProvider;
  let assemblyLibrarySearchService: AssemblyLibrarySearchService;
  let workbenchAssemblyContentItemMapper: WorkbenchAssemblyContentItemMapper;
  let translocoService: TranslocoService;
  let estimatesApi: EstimatesApi;
  let toastService: MepToastService;

  beforeEach(() => {
    assemblyLibrarySearchService = MockService(AssemblyLibrarySearchService, {
      getAssemblySeededDetails() {
        return of({});
      },
    });

    workbenchAssemblyContentItemMapper = MockService(WorkbenchAssemblyContentItemMapper, {
      mapAssemblyDetailsToContentItem() {
        return { itemId: 'mapped-item-id' } as ContentItem;
      },
    });

    translocoService = MockService(TranslocoService);
    spyOn(translocoService, 'translate').and.returnValue('takeoff.assemblyLibraryUnavailable' as any);

    estimatesApi = MockService(EstimatesApi, {
      laborUnits$: new BehaviorSubject(LaborUnits.TrimbleLabor),
    });

    toastService = MockService(MepToastService, {
      error() {},
    });

    TestBed.configureTestingModule({
      providers: [
        SeededWorkbenchAssembliesContentProvider,
        { provide: AssemblyLibrarySearchService, useValue: assemblyLibrarySearchService },
        { provide: WorkbenchAssemblyContentItemMapper, useValue: workbenchAssemblyContentItemMapper },
        { provide: TranslocoService, useValue: translocoService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MepToastService, useValue: toastService },
      ],
    });

    subject = TestBed.inject(SeededWorkbenchAssembliesContentProvider);
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should declare the seeded workbench provider key', () => {
    expect(subject.providerKey).toEqual(SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
  });

  it('should map seeded assembly details to a content item', (done) => {
    const assemblyId = 'seeded-id';
    const laborUnits$ = estimatesApi.laborUnits$ as BehaviorSubject<LaborUnits>;
    laborUnits$.next(LaborUnits.NECADifficult);

    const seededAssembly = { assemblyId: 'seeded-id' };
    const mappedContentItem = { itemId: 'mapped-seeded-id' } as ContentItem;

    spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails').and.returnValue(of(seededAssembly));
    spyOn(workbenchAssemblyContentItemMapper, 'mapAssemblyDetailsToContentItem').and.returnValue(mappedContentItem);

    subject.getContentDetails(assemblyId).subscribe((result) => {
      expect(assemblyLibrarySearchService.getAssemblySeededDetails).toHaveBeenCalledWith(assemblyId);
      expect(workbenchAssemblyContentItemMapper.mapAssemblyDetailsToContentItem).toHaveBeenCalledWith(
        assemblyId,
        seededAssembly,
        WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
        LaborUnits.NECADifficult
      );
      expect(result).toEqual(mappedContentItem);
      done();
    });
  });

  it('should show a toast and propagate error when seeded assembly details fail to load', (done) => {
    const expectedError = new Error('seeded-load-failed');

    spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails').and.returnValue(
      throwError(() => expectedError)
    );
    (translocoService.translate as jasmine.Spy).and.returnValue('translated-unavailable-message' as any);
    spyOn(toastService, 'error').and.callThrough();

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
});
