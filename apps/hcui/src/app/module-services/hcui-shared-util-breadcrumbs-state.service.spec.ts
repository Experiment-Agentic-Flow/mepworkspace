import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { of } from 'rxjs';
import { ItemLibraryFeatureStateService } from './item-library-feature-state.service';
import { MockService } from 'ng-mocks';
import { BreadcrumbsApiStateService } from './hcui-shared-util-breadcrumbs-state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

describe('BreadcrumbsApiStateService', () => {
  let estimatesFacade: EstimatesFacade;
  let projectsFacade: ProjectsFacade;
  let licenseFacade: LicenseFacade;


  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: of(),
    });

    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: of(),
      allUserProjects$: of()
    });

    licenseFacade = MockService(LicenseFacade, {
      featureDevEstimatesLandingPage$: of(),
    });

    TestBed.configureTestingModule({
      providers: [
        BreadcrumbsApiStateService,
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(BreadcrumbsApiStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedEstimate$', () => {
    it('should provide the selectedEstimate', () => {
      const expectedEstimate = { id: '123545', name: 'Estimate' } as Estimate;
      estimatesFacade.selectedEstimate$ = of(expectedEstimate);
      const subject = TestBed.inject(BreadcrumbsApiStateService);
      const emits = [];
      subject.selectedEstimate$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(expectedEstimate);
    });
  });

  describe('selectedProject$', () => {
    it('should provide the selectedProject', () => {
      const expectedProject = { id: '6789', name: 'Project' } as ProjectResponse;
      projectsFacade.selectedProject$ = of(expectedProject);
      const subject = TestBed.inject(BreadcrumbsApiStateService);
      const emits = [];
      subject.selectedProject$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(expectedProject);
    });
  });

  describe('allUserProjects$', () => {
    it('should provide allUserProjects', () => {
      const expectedProjects = [{ id: '6789', name: 'Project1' }, { id: '587269', name: 'Project2' }] as ProjectResponse[];
      projectsFacade.allUserProjects$ = of(expectedProjects);
      const subject = TestBed.inject(BreadcrumbsApiStateService);
      const emits = [];
      subject.allUserProjects$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(expectedProjects);
    });
  });

  describe('featureDevEstimatesLandingPage$', () => {
    [true, false].forEach((value) => {
      it('should provide the featureDevEstimatesLandingPage feature flag value', () => {
        const expectedFeatureDevEstimatesLandingPageValue = value;
        licenseFacade.featureDevEstimatesLandingPage$ = of(expectedFeatureDevEstimatesLandingPageValue);
        const subject = TestBed.inject(BreadcrumbsApiStateService);
        const emits = [];
        subject.isEstimatesLandingPageEnabled$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual(expectedFeatureDevEstimatesLandingPageValue);
      });
    })
  });
});