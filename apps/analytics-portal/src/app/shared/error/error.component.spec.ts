import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { DataSharingConfig } from '@hcworkspace/analytics-portal/data-sharing';
import { ErrorService } from 'apps/analytics-portal/src/app/services/error.service';
import { IdentityService } from 'apps/analytics-portal/src/app/services/identity.service';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { MockErrorService } from 'apps/analytics-portal/src/testing/mocks/mock-error.service';
import { MockIdentityService } from 'apps/analytics-portal/src/testing/mocks/mock-identity-service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { ErrorComponent } from './error.component';
import { ProfilesService } from 'libs/analytics-portal/data-sharing/src/lib/services/profiles.service';
import { MockProfilesService } from 'libs/analytics-portal/data-sharing/src/lib/mocks/mock-profiles-service';

describe('ErrorComponent', () => {
  let component: ErrorComponent;
  let fixture: ComponentFixture<ErrorComponent>;
  const config: DataSharingConfig = {} as any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ErrorComponent],
      providers: [
        { provides: IdentityService, useClass: MockIdentityService },
        { provides: ProfilesService, useClass: MockProfilesService },
        { provides: ErrorService, useClass: MockErrorService },
        { provides: StateService, useClass: MockStateService },
        { provide: DataSharingConfig, useFactory: () => config },
      ],
      imports: [ModalModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setHideHeaderFooterAndNav on ngOnDestroy', () => {
    const spy = spyOn(component.stateService, 'setHideHeaderFooterAndNav');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should call identityService.logout on logout', () => {
    const spy = spyOn(component.identityService, 'logout');
    component.logout();
    expect(spy).toHaveBeenCalled();
  });
});
