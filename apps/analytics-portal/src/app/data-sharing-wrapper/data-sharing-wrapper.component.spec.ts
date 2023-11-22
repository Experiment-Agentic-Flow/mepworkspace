import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataSharingService } from 'apps/analytics-portal/src/app/services/data-sharing.service';
import { IdentityService } from 'apps/analytics-portal/src/app/services/identity.service';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { MockIdentityService } from 'apps/analytics-portal/src/testing/mocks/mock-identity-service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { MockDataSharingService } from '../../../src/testing/mocks/mock-data-sharing-service';
import { MockComponent } from 'ng-mocks';

import { DataSharingWrapperComponent } from './data-sharing-wrapper.component';
import { RouterTestingModule } from '@angular/router/testing';
import { DataSharingComponent } from 'libs/analytics-portal/data-sharing/src/lib/components/data-sharing/data-sharing.component';
import { ProfilesService } from 'libs/analytics-portal/data-sharing/src/lib/services/profiles.service';
import { MockProfilesService } from 'libs/analytics-portal/data-sharing/src/lib/mocks/mock-profiles-service';

describe('DataSharingWrapperComponent', () => {
  let component: DataSharingWrapperComponent;
  let fixture: ComponentFixture<DataSharingWrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DataSharingWrapperComponent, MockComponent(DataSharingComponent) ],
      providers: [
        {provide: StateService, useClass: MockStateService},
        {provide: IdentityService, useClass: MockIdentityService},
        {provide: ProfilesService, useClass: MockProfilesService},
        {provide: DataSharingService, useClass: MockDataSharingService}
      ],
      imports: [ RouterTestingModule ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataSharingWrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
