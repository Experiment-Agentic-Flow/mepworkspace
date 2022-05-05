import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { CustomerRole } from '../../../src/app/models/customer-role';
import { MockFactory } from '../../../src/testing/mock-factory';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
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
    expect(component.showTabbedReports).toEqual(true);
  });

  it('should show the default report for a distributor user', () => {
    const user = MockFactory.getMockUserDistributor();
    component.stateService.setCurrentUser(user);
    component.stateService.setEffectiveRole(CustomerRole.distributor);
    component.ngOnInit();
    expect(component.showDefaultReports).toEqual(true);
    expect(component.showTabbedReports).toEqual(false);
  });

  it('should show the default report for a non-premium manufacturer user', () => {
    const user = MockFactory.getMockUserManufacturer();
    user.customerIsPremium = false;
    component.stateService.setCurrentUser(user);
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.ngOnInit();
    expect(component.showDefaultReports).toEqual(true);
    expect(component.showTabbedReports).toEqual(false);
  });

});
