import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedContentPricingStateService } from './shared-content-pricing-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('SharedContentPricingStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedContentPricingStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              sessionToken$: EMPTY,
            }),
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContentPricingStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "sessionToken$" to value of "sessionToken$" observable from the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(MepAuthenticateFacade);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
  });

  it('should build the starting breadcrumb', () => {
    const subject = TestBed.inject(SharedContentPricingStateService);

    const emits = [];
    subject.startingBreadcrumb$.subscribe((breadcrumb) => emits.push(breadcrumb));

    expect(emits[0].length).toEqual(1);
    expect(emits[0][0]).toEqual({ name: 'Bom', path: '/bom' });
  });
});
