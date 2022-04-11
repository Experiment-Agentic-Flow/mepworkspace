import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockCustomerService } from '../../../src/testing/mocks/mock-customer.service';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { CustomerService } from '../services/customer.service';
import { StateService } from '../services/state.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [HomeComponent],
        providers: [
          { provide: CustomerService, useClass: MockCustomerService },
          { provide: StateService, useClass: MockStateService }
        ],
        imports: [OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
