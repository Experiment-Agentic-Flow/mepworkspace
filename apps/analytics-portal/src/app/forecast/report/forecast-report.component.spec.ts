import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockCustomerService } from 'apps/analytics-portal/src/testing/mocks/mock-customer.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { MockToastService } from 'apps/analytics-portal/src/testing/mocks/mock-toast-service';
import { CustomerService } from '../../services/customer.service';
import { StateService } from '../../services/state.service';
import { ToastService } from '../../services/toast.service';
import { ForecastReportComponent } from './forecast-report.component';

describe('ForecastReportComponent', () => {
    let component: ForecastReportComponent;
    let fixture: ComponentFixture<ForecastReportComponent>;

    beforeEach(
        waitForAsync(() => {
        TestBed.configureTestingModule({
            declarations: [ForecastReportComponent],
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
        fixture = TestBed.createComponent(ForecastReportComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
