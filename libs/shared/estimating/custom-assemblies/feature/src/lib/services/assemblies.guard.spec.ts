import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { AssembliesGuard, StateService } from '../..';
import { MockService } from 'ng-mocks';
import { RegionsIndustriesHelper, RegionsIndustriesHelperConfig } from '@hcworkspace/shared/estimating/utilities/regions-industries';

describe('AssembliesGuard  Guard', () => {
  let subject: AssembliesGuard;
  let regionsIndustriesHelperConfig: RegionsIndustriesHelperConfig;

  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };
    const stateServiceStub = {
      applicationSettings$: of({}),
    } as StateService;

    const config: RegionsIndustriesHelperConfig = {
      regionsIndustriesConfig: <RegionsIndustriesConfig>{
        regionsIndustries: [
          { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
          {
            region: Discriminator.UK,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
        ],
      },
    };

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
        { provide: RegionsIndustriesHelperConfig, useValue: () => config },
        { provide: RegionsIndustriesHelper, useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock) },
      ],
    });

    subject = TestBed.inject(AssembliesGuard);
    regionsIndustriesHelperConfig = TestBed.inject(RegionsIndustriesHelperConfig);
    regionsIndustriesHelperConfig.regionsIndustriesConfig = config.regionsIndustriesConfig;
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

      regionsIndustriesHelperConfig.regionsIndustriesConfig = <RegionsIndustriesConfig>{
        regionsIndustries: [
          { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
      };

      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(testCase.expected);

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

      regionsIndustriesHelperConfig.regionsIndustriesConfig = <RegionsIndustriesConfig>{
        regionsIndustries: [
          { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
      };
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(testCase.expected);

      const emits = [];
      const expected$ = hot('d|', { d: '' });
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          assembliesGuard: {
            redirectTo: '',
          },
        },
      };

      subject.canActivate(next).subscribe((result) => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
      expect(subject.buildTree).toHaveBeenCalledWith('');
    })
  );
});
