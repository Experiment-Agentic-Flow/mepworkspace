import { TestBed } from '@angular/core/testing';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ModelsFeatureStateService } from './models-feature-state.service';

describe('ModelsFeatureStateService', () => {
  let customerFacade: CustomerFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let projectsFacade: ProjectsFacade;
  let estimatesFacade: EstimatesFacade;
  let modelsFacade: ModelsFacade;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade, {
      selectedCustomerId$: EMPTY,
    });
    spyOnAllFunctions(customerFacade);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
    });
    spyOnAllFunctions(mepAuthenticateFacade);

    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
      filesAndFolders$: EMPTY,
    });
    spyOnAllFunctions(projectsFacade);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    modelsFacade = MockService(ModelsFacade, {
      model3DProperties$: EMPTY,
    });
    spyOnAllFunctions(modelsFacade);

    TestBed.configureTestingModule({
      providers: [
        ModelsFeatureStateService,
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: ModelsFacade, useValue: modelsFacade },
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
        customerFacade.selectedCustomerId$ = of(value);
        const subject = TestBed.inject(ModelsFeatureStateService);

        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );

    it('should not provide value if customer is undefined', () => {
      customerFacade.selectedCustomerId$ = of(undefined);
      const subject = TestBed.inject(ModelsFeatureStateService);

      subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(undefined));
    });
  });

  it('selectedProject should provide value from ProjectsFacade', () => {
    projectsFacade.selectedProject$ = of(<any>{ id: 'project-id' });
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.selectedProject$.subscribe((project) => expect(project).toEqual(<any>{ id: 'project-id' }));
  });

  it('model3DProperties should provide value from ModelsFacade', () => {
    const propInfo: PropertyInfo[] = [
      { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: PropertyType.StringValue },
    ];
    modelsFacade.model3DProperties$ = of(propInfo);
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.model3DProperties$.subscribe((project) => expect(project).toEqual(propInfo));
  });

  it('filesAndFolders$ should provide value from ProjectsFacade', () => {
    projectsFacade.filesAndFolders$ = of(<any>[{ id: 'file-id' }]);
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.filesAndFolders$.subscribe((filesAndFolders) => expect(filesAndFolders).toEqual(<any>[{ id: 'file-id' }]));
  });

  it('selectedEstimate$ should provide value from EstimatesFacade', () => {
    estimatesFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.selectedEstimate$.subscribe((estimate) => expect(estimate).toEqual(<any>{ id: 'estimate-id' }));
  });

  it('getFilesAndFolders should call ProjectsFacade getFilesAndFolders', () => {
    const subject = TestBed.inject(ModelsFeatureStateService);

    subject.getFilesAndFolders();

    expect(projectsFacade.getFilesAndFolders).toHaveBeenCalled();
  });
});
