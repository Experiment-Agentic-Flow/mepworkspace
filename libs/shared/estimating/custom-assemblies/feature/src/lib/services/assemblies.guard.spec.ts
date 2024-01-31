import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { hot } from 'jest-marbles';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { AssembliesGuard, StateService } from '../..';
import { MockService } from 'ng-mocks';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

describe('AssembliesGuard  Guard', () => {
  let subject: AssembliesGuard;

  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };
    const stateServiceStub = {
      applicationSettings$: of({}),
    } as StateService;

    const regionsIndustriesHelperMock = {
      checkIfSelectedRegionAndIndustriesAreSupported() {
        return false;
      },
    };

    TestBed.configureTestingModule({
      providers: [
        AssembliesGuard,
        { provide: Router, useFactory: () => routerStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: RegionsIndustriesHelper,
          useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock),
        },
      ],
    });

    subject = TestBed.inject(AssembliesGuard);
  });

  it('should inject the guard', inject([AssembliesGuard], (guard: AssembliesGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await subject.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  [
    { expected: true, region: Discriminator.US, industry: DiscriminatorIndustry.Electrical },
    { expected: true, region: Discriminator.CA, industry: DiscriminatorIndustry.Electrical },
  ].forEach((testCase) =>
    it(`should activate, when region is ${testCase.region} and industry is ${testCase.industry}`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of({
        region: testCase.region,
        industry: testCase.industry,
        tenant: '',
        regionSettings: {},
        isEditMode: false,
        selectedIndustries: [testCase.industry],
      });
      stateService.supportedRegionIndustries = [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      ];

      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      jest.spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').mockReturnValue(
        testCase.expected
      );

      const emits = [];
      const next: ActivatedRouteSnapshot = <any>{};

      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(testCase.expected);
    })
  );

  [
    { expected: false, region: Discriminator.UK, industry: DiscriminatorIndustry.Mechanical },
    { expected: false, region: Discriminator.UK, industry: DiscriminatorIndustry.Electrical },
    { expected: false, region: Discriminator.US, industry: DiscriminatorIndustry.Mechanical },
    { expected: false, region: Discriminator.CA, industry: DiscriminatorIndustry.Mechanical },
  ].forEach((testCase) =>
    it(`should not activate and redirect to and region is not ${testCase.region} or industry is not ${testCase.industry}`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of({
        region: testCase.region,
        industry: testCase.industry,
        tenant: '',
        regionSettings: {},
        isEditMode: false,
        selectedIndustries: [testCase.industry],
      });

      stateService.supportedRegionIndustries = [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      ];
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      jest.spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').mockReturnValue(
        testCase.expected
      );

      const emits = [];
      const expected$ = hot('d|', { d: '' });
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          assembliesGuard: {
            redirectTo: '',
          },
        },
      };

      const subjectNext = subject.canActivate(next);
      subjectNext.subscribe((result) => emits.push(result));

      jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

      expect(subjectNext).toSatisfyOnFlush(() => {
        expect(subject.canActivate(next)).toBeObservable(expected$);
        expect(subject.buildTree).toHaveBeenCalledWith('');
      });
    })
  );
});
