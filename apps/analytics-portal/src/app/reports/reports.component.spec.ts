import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { CustomerRole } from '../../../src/app/models/customer-role';
import { MockFactory } from '../../../src/testing/mock-factory';
import { MockCustomerService } from '../../../src/testing/mocks/mock-customer.service';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { CustomerService } from '../services/customer.service';
import { StateService } from '../services/state.service';
import { ReportsComponent } from './reports.component';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let fixture: ComponentFixture<ReportsComponent>;

  beforeEach( async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportsComponent],
      providers: [
        { provide: StateService, useClass: MockStateService }
      ],
      imports: [OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the manufacturer report for a premium manufacturer user', () => {
    const user = MockFactory.getMockUserManufacturer();
    user.customerIsPremium = true;
    component.stateService.setCurrentUser(user);
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.ngOnInit();
    expect(component.showDefaultReports).toEqual(false);
    expect(component.showManufacturerReports).toEqual(true);
  });

  it('should show the default report for a non-manufacturer user', () => {
    const user = MockFactory.getMockUserInternal();
    component.stateService.setCurrentUser(user);
    component.stateService.setEffectiveRole(CustomerRole.internal);
    component.ngOnInit();
    expect(component.showDefaultReports).toEqual(true);
    expect(component.showManufacturerReports).toEqual(false);
  });

  it('should show the default report for a non-premium manufacturer user', () => {
    const user = MockFactory.getMockUserManufacturer();
    user.customerIsPremium = false;
    component.stateService.setCurrentUser(user);
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.ngOnInit();
    expect(component.showDefaultReports).toEqual(true);
    expect(component.showManufacturerReports).toEqual(false);
  });

});
