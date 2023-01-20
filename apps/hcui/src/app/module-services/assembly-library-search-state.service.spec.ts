import { TestBed } from '@angular/core/testing';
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

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimateIndustry$ = EMPTY;

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.rootFolders$ = of([]);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: EstimatesFacade,
          useValue: estimatesFacade,
        },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
      ],
    });    
  });

  it('should be created', () => {
    service = TestBed.inject(AssemblyLibrarySearchStateService);
    expect(service).toBeTruthy();
  });

  it('should set the rootFolder', (done) => {
    const rootFolders = [
      { id: '1', folderName: 'Electrical' },
      { id: '2', folderName: 'Mechanical' },
      { id: '3', folderName: 'HVAC' },
    ] as AssemblyFolder[];
    assembliesFacade.rootFolders$ = of(rootFolders);
    estimatesFacade.selectedEstimateIndustry$ = of(DiscriminatorIndustry.Electrical);    
    service = TestBed.inject(AssemblyLibrarySearchStateService);

    service.rootFolderId$.subscribe(item=> {
      expect(item).toEqual('1');
      done();
    })

  });
});
