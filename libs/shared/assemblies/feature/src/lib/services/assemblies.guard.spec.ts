import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { AssembliesGuard, StateService } from '../..';

describe('AssembliesGuard  Guard', () => {
  let subject: AssembliesGuard;

  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };
    const stateServiceStub = <any>{
      applicationSettings$: of({}),
    };

    TestBed.configureTestingModule({
      providers: [
        AssembliesGuard,
        { provide: Router, useFactory: () => routerStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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
    it('should activate, when region is US and industry is Electrical', () => {
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of({
        region: testCase.region,
        industry: testCase.industry,
        tenant: '',
        regionSettings: {},
        isEditMode : false,
        selectedIndustries: []

      });
      const emits = [];
      const next: ActivatedRouteSnapshot = <any>{};

      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(testCase.expected);
    })
  );

  it('should not activate and redirect to, when region is not CA and US or industry is not Electrical', () => {
    const stateService = TestBed.inject(StateService);
    stateService.applicationSettings$ = of({
      region: Discriminator.UK,
      industry: DiscriminatorIndustry.Electrical,
      tenant: '',
      regionSettings: {},
      isEditMode : false,
      selectedIndustries: []
    });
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
  });
});
