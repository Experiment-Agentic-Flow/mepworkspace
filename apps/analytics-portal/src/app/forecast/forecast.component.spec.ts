import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { MockCustomerService } from '../../testing/mocks/mock-customer.service';
import { MockToastService } from '../../testing/mocks/mock-toast-service';
import { CustomerService } from '../services/customer.service';
import { StateService } from '../services/state.service';
import { ToastService } from '../services/toast.service';
import { ForecastComponent } from './forecast.component';

describe('ForecastComponent', () => {
    let component: ForecastComponent;
    let fixture: ComponentFixture<ForecastComponent>;

    beforeEach(
        waitForAsync(() => {
        TestBed.configureTestingModule({
            declarations: [ForecastComponent],
            providers: [
                { provide: CustomerService, useClass: MockCustomerService },
                { provide: StateService, useClass: MockStateService },
                { provide: ToastService, useClass: MockToastService }
            ],
            imports: [OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
        }).compileComponents();
        })
    );

    beforeEach(() => {
        fixture = TestBed.createComponent(ForecastComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
