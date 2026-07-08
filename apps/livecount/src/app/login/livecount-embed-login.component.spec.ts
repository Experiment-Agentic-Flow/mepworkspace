import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, Params, Router } from '@angular/router';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { LiveCountEmbedLoginComponent } from './livecount-embed-login.component';

describe('LiveCountEmbedLoginComponent', () => {
  let activatedRoute: ActivatedRoute;
  let router: Router;
  let liveCountMessageApi: LiveCountMessageApi;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(async () => {
    activatedRoute = MockService(ActivatedRoute, {
      get snapshot() {
        return { queryParams: {} } as ActivatedRouteSnapshot;
      },
    });

    router = MockService(Router, {
      navigate: jest.fn(),
    });

    liveCountMessageApi = MockService(LiveCountMessageApi, {
      setLoginStabilized: jest.fn(),
      useWebView: jest.fn(),
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      authorize: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: Router, useValue: router },
        { provide: LiveCountMessageApi, useValue: liveCountMessageApi },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  let component: LiveCountEmbedLoginComponent;
  let fixture: ComponentFixture<LiveCountEmbedLoginComponent>;
  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(LiveCountEmbedLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should navigate to error if no access token', () => {
    jest.spyOn(activatedRoute, 'snapshot', 'get').mockReturnValue({
      queryParams: {},
    } as ActivatedRouteSnapshot);

    createComponent();

    expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.API_ERROR]);
    expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
  });

  it('should authorize and use web view if access token is provided', () => {
    jest.spyOn(activatedRoute, 'snapshot', 'get').mockReturnValue({
      queryParams: {
        access_token: 'test-jwt',
      } as Params,
    } as ActivatedRouteSnapshot);

    createComponent();

    expect(liveCountMessageApi.useWebView).toHaveBeenCalled();
    expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith('test-jwt');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
