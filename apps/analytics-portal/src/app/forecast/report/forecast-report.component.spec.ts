import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockCustomerService } from '../../../testing/mocks/mock-customer.service';
import { MockLogService } from '../../..//testing/mocks/mock-log.service';
import { MockReportsService } from '../../../testing/mocks/mock-reports.service';
import { MockStateService } from '../../../testing/mocks/mock-state.service';
import { MockToastService } from '../../../testing/mocks/mock-toast-service';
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
        jest.spyOn(component, 'initReport').mockImplementation(() => {});

        let testReq = new ForecastRequestModel();
        testReq.forecastValue = 'test';
        testReq.predictionRange = 'Thirty';

        component.updateForecastRequest = testReq;
        fixture.detectChanges();

        expect(component.initReport).toHaveBeenCalled();
    });

    it('should not call Report Service from InitReport()', () => {
        expect(component).toBeTruthy();
        jest.spyOn(component.reportService, 'getCommodityForecast').mockImplementation(() => {});

        let testReq = null;

        component.forecastReq = testReq;
        component.initReport();
        fixture.detectChanges();

        expect(component.reportService.getCommodityForecast).not.toHaveBeenCalled();
    });
});
