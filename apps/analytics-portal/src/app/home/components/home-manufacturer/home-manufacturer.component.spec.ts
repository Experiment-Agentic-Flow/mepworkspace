import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { ReportsService } from '../../../../../src/app/services/reports.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { UserService } from '../../../../../src/app/services/user.service';
import { MockReportsService } from '../../../../../src/testing/mocks/mock-reports.service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { MockUserService } from '../../../../../src/testing/mocks/mock-user.service';
import { MockFactory } from '../../../../testing/mock-factory';
import { CustomerRole } from '../../../models/customer-role';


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
        { provide: StateService, useClass: MockStateService },
        { provide: UserService, useClass: MockUserService }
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

  it('should call embedReport() 8 times when calling initReportsExternal()', () => {
    const spy = spyOn(component, 'embedReport');
    component.initReportsExternal();
    expect(spy).toHaveBeenCalledTimes(8);
  });
  it('should call embedReport() 8 times when calling initReportsEInternal()', () => {
    const spy = spyOn(component, 'embedReport');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserInternal());
    state.setEffectiveRole(CustomerRole.internal);
    state.setEffectiveParentCustomerId('999');
    state.setEffectiveChildCustomerId('999');
    component.ngAfterViewInit();
    expect(spy).toHaveBeenCalledTimes(8);
  });
  it('should call isChildCustomerSelected when internal role is not selected', () => {
    const spy = spyOn(component, 'isChildCustomerSelected');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserManufacturer());
    state.setEffectiveRole(CustomerRole.manufacturer);
    state.setEffectiveParentCustomerId('999');
    state.setEffectiveChildCustomerId('999');
    component.initReportsInternal();
    expect(spy).toHaveBeenCalled();
  });
});
