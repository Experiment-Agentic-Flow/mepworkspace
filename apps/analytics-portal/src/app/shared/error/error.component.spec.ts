import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { DataSharingConfig, MockProfilesService, ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';
import { ErrorService } from '../../services/error.service';
import { IdentityService } from '../../services/identity.service';
import { StateService } from '../../services/state.service';
import { MockErrorService } from '../../../testing/mocks/mock-error.service';
import { MockIdentityService } from '../../../testing/mocks/mock-identity-service';
import { MockStateService } from '../../../testing/mocks/mock-state.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { ErrorComponent } from './error.component';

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
        provideZoneChangeDetection(),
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
    const spy = jest.spyOn(component.stateService, 'setHideHeaderFooterAndNav');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should call identityService.logout on logout', () => {
    const spy = jest.spyOn(component.identityService, 'logout');
    component.logout();
    expect(spy).toHaveBeenCalled();
  });
});
