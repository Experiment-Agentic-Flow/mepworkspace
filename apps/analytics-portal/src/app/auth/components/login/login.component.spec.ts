import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterModule } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockProfilesService } from 'libs/shared/data-sharing/util/src/lib/mocks/mock-profiles-service';
import { ProfilesService } from 'libs/shared/data-sharing/util/src/lib/services/profiles.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { ErrorService } from '../../../../../src/app/services/error.service';
import { IdentityService } from '../../../../../src/app/services/identity.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { MockErrorService } from '../../../../../src/testing/mocks/mock-error.service';
import { MockIdentityService } from '../../../../../src/testing/mocks/mock-identity-service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';

import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: ProfilesService, useClass: MockProfilesService}
      ],
      imports: [ModalModule.forRoot(), OAuthModule.forRoot(), HttpClientTestingModule,
      RouterModule.forRoot([]), RouterTestingModule.withRoutes([])
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginComponent);
    router = TestBed.inject(Router);
    component = fixture.componentInstance;
    component.stateService.previousUrl = '/test';
    component.stateService.setIsAuthenticated(true);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call router.navigate() when calling ngOnInit() when stateService.isAuthenticated is true', () => {
    const spy = spyOn(router, 'navigate');
    component.ngOnInit();
    expect(spy).toHaveBeenCalledWith([component.stateService.previousUrl]);
  });

  it('should call initSubscriptions() when calling ngOnInit() when stateService.isAuthenticated is false', () => {
    component.stateService.setIsAuthenticated(false);
    const spy = spyOn(component, 'initSubscriptions');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
});
