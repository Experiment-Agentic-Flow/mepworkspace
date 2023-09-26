import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ModelsFeatureStateService } from './models-feature-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('ModelsFeatureStateService', () => {
  const customerFacadeStub = <any>{
    selectedCustomerId$: of('customer-id'),
  };

  const estimatesFacadeStub = <any>{
    selectedEstimate$: of({}),
    selectedEstimateId$: of('estimate-id'),
  };

  const projectsFacadeStub = <any>{
    selectedProject$: of({}),
    filesAndFolders: of([]),
    selectedProjectId$: of('project-id'),
    getFilesAndFolders: () => {},
  };

  const mepAuthenticateFacadeStub = <any>{
    userId$: of('user-id'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ModelsFeatureStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
      ],
    });
  });
  it('should be created', () => {
    const subject = TestBed.inject(ModelsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('customerId$', () => {
    ['org-id-1', 'org-id-2'].forEach((value) =>
      it(`should provide value (${value}) in accessToken$`, () => {
        const customerFacadeStub = TestBed.inject(CustomerFacade);
        customerFacadeStub.selectedCustomerId$ = of(value);
        const subject = TestBed.inject(ModelsFeatureStateService);
        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );

    it('should not provide value if customer is undefined', () => {
      const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
      customerFacadeStub.selectedCustomerId$ = of(undefined);
      const subject = TestBed.inject(ModelsFeatureStateService);
      subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(undefined));
    });
  });

  it('selectedProject should provide value from ProjectsFacade', () => {
    const projectsFacadeStub = TestBed.inject(ProjectsFacade);
    projectsFacadeStub.selectedProject$ = of(<any>{ id: 'project-id' });
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.selectedProject$.subscribe((project) => expect(project).toEqual(<any>{ id: 'project-id' }));
  });

  it('filesAndFolders$ should provide value from ProjectsFacade', () => {
    const projectsFacadeStub = TestBed.inject(ProjectsFacade);
    projectsFacadeStub.filesAndFolders$ = of(<any>[{ id: 'file-id' }]);
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.filesAndFolders$.subscribe((filesAndFolders) => expect(filesAndFolders).toEqual(<any>[{ id: 'file-id' }]));
  });

  it('selectedEstimate$ should provide value from EstimatesFacade', () => {
    const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.selectedEstimate$.subscribe((estimate) => expect(estimate).toEqual(<any>{ id: 'estimate-id' }));
  });

  it('getFilesAndFolders should call ProjectsFacade getFilesAndFolders', () => {
    const projectsFacadeStub = TestBed.inject(ProjectsFacade);
    const getFilesAndFoldersSpy = spyOn(projectsFacadeStub, 'getFilesAndFolders');
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.getFilesAndFolders();

    expect(getFilesAndFoldersSpy).toHaveBeenCalled();
  });
});
