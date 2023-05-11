import { TestBed } from '@angular/core/testing';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { AssemblyLibrarySearchStateService } from './assembly-library-search-state.service';

describe('AssemblyLibrarySearchStateService', () => {
  let service: AssemblyLibrarySearchStateService;
  let estimatesFacade: EstimatesFacade;
  let assembliesFacade: AssembliesFacade;
  let itemManagerFacade: ItemManagerFacade;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = EMPTY;

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.rootFolders$ = of([]);

    itemManagerFacade = MockService(ItemManagerFacade);

    TestBed.configureTestingModule({
      providers: [
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: ItemManagerFacade, useValue: itemManagerFacade }
      ],
    });
  });

  it('should be created', () => {
    service = TestBed.inject(AssemblyLibrarySearchStateService);
    expect(service).toBeTruthy();
  });

  it('should set the rootFolder based on the selected favourite industry', (done) => {
    const rootFolders = [
      { id: '1', folderName: 'Electrical' },
      { id: '2', folderName: 'Mechanical' },
      { id: '3', folderName: 'HVAC' },
    ] as AssemblyFolder[];
    assembliesFacade.rootFolders$ = of(rootFolders);
    itemManagerFacade.selectedFavorite$ = of (<any>{id: "1234", industry: DiscriminatorIndustry.Electrical})
    estimatesFacade.selectedEstimateIndustry$ = of(null);
    service = TestBed.inject(AssemblyLibrarySearchStateService);

    service.rootFolderId$.subscribe((item) => {
      expect(item).toEqual('1');
      done();
    });
  });

  it('should set the rootFolder based on the selected estimate industry in no favourite is selected', (done) => {
    const rootFolders = [
      { id: '1', folderName: 'Electrical' },
      { id: '2', folderName: 'Mechanical' },
      { id: '3', folderName: 'HVAC' },
    ] as AssemblyFolder[];
    assembliesFacade.rootFolders$ = of(rootFolders);
    itemManagerFacade.selectedFavorite$ = of (null)
    estimatesFacade.selectedEstimateIndustry$ = of(DiscriminatorIndustry.HVAC);
    service = TestBed.inject(AssemblyLibrarySearchStateService);

    service.rootFolderId$.subscribe((item) => {
      expect(item).toEqual('3');
      done();
    });
  });
});
