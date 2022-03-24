import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { ReportsService } from '../../../../../src/app/services/reports.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { MockReportsService } from '../../../../../src/testing/mocks/mock-reports.service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';

import { HomeManufacturerComponent } from './home-manufacturer.component';

describe('HomeManufacturerComponent', () => {
  let component: HomeManufacturerComponent;
  let fixture: ComponentFixture<HomeManufacturerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HomeManufacturerComponent ],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: ReportsService, useClass: MockReportsService },
      ],
      imports: [OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeManufacturerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call embedReport() 7 times when calling initReports()', () => {
    const spy = spyOn(component, 'embedReport');
    component.initReports();
    expect(spy).toHaveBeenCalledTimes(7);
  });
});
