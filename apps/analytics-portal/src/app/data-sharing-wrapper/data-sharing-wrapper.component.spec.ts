import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DataSharingService } from '../services/data-sharing.service';
import { IdentityService } from '../services/identity.service';
import { StateService } from '../services/state.service';
import { MockIdentityService } from '../../testing/mocks/mock-identity-service';
import { MockStateService } from '../../testing/mocks/mock-state.service';
import { MockDataSharingService } from '../../../src/testing/mocks/mock-data-sharing-service';
import { MockComponent } from 'ng-mocks';

import { DataSharingWrapperComponent } from './data-sharing-wrapper.component';
import { RouterTestingModule } from '@angular/router/testing';
import { DataSharingComponent, MockProfilesService, ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';

describe('DataSharingWrapperComponent', () => {
  let component: DataSharingWrapperComponent;
  let fixture: ComponentFixture<DataSharingWrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DataSharingWrapperComponent, MockComponent(DataSharingComponent)],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: ProfilesService, useClass: MockProfilesService },
        { provide: DataSharingService, useClass: MockDataSharingService },
        provideZoneChangeDetection(),
      ],
      imports: [RouterTestingModule],
    }).compileComponents();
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
