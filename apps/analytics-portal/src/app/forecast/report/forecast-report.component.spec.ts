import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockCustomerService } from 'apps/analytics-portal/src/testing/mocks/mock-customer.service';
import { MockLogService } from 'apps/analytics-portal/src/testing/mocks/mock-log.service';
import { MockReportsService } from 'apps/analytics-portal/src/testing/mocks/mock-reports.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { MockToastService } from 'apps/analytics-portal/src/testing/mocks/mock-toast-service';
import { ForecastRequestModel } from '../../models/requests/forecast-request';
import { CustomerService } from '../../services/customer.service';
import { LogService } from '../../services/log.service';
import { ReportsService } from '../../services/reports.service';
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
                { provide: ToastService, useClass: MockToastService },
                { provide: ReportsService, useClass: MockReportsService },
                { provide: LogService, useClass: MockLogService }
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

    it('should call InitReport() from setting updateForecastRequest', () => {
        expect(component).toBeTruthy();
        spyOn(component, 'initReport');

        let testReq = new ForecastRequestModel();
        testReq.commodity = 'test';
        testReq.predictionRange = 'Thirty';

        component.updateForecastRequest = testReq;
        fixture.detectChanges();

        expect(component.initReport).toHaveBeenCalled();
    });

    it('should call Report Service from InitReport()', () => {
        expect(component).toBeTruthy();
        spyOn(component.reportService, 'getCommodityForecast');

        let testReq = new ForecastRequestModel();
        testReq.commodity = 'test';
        testReq.predictionRange = 'Thirty';

        component.forecastReq = testReq;
        component.initReport();
        fixture.detectChanges();

        expect(component.reportService.getCommodityForecast).toHaveBeenCalled();
    });
});
