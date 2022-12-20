import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockErrorService } from 'apps/analytics-portal/src/testing/mocks/mock-error.service';
import { MockReportsService } from 'apps/analytics-portal/src/testing/mocks/mock-reports.service';
import moment from 'moment';
import { MockStateService } from '../../../../src/testing/mocks/mock-state.service';
import { ErrorService } from '../../services/error.service';
import { ReportsService } from '../../services/reports.service';
import { StateService } from '../../services/state.service';
import { ForecastSelectionComponent } from './forecast-selection.component';

describe('ForecastSelectionComponent', () => {
    let component: ForecastSelectionComponent;
    let fixture: ComponentFixture<ForecastSelectionComponent>;

    beforeEach(
        waitForAsync(() => {
        TestBed.configureTestingModule({
            declarations: [ForecastSelectionComponent],
            providers: [
                { provide: StateService, useClass: MockStateService },
                { provide: ErrorService, useClass: MockErrorService },
                { provide: ReportsService, useClass: MockReportsService }
            ],
            imports: [OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
        }).compileComponents();
        })
    );

    beforeEach(() => {
        fixture = TestBed.createComponent(ForecastSelectionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should run submit() and get response', () => {
        expect(component).toBeTruthy();
        spyOn(component.embedReport, 'emit');

        component.submit();
        fixture.detectChanges();

        expect(component.embedReport.emit).toHaveBeenCalled();
    });

    it('should validate date range is true', () => {
        expect(component).toBeTruthy();

        expect(component.validDateRange).toBeTruthy();
        const range: Date[]= [new Date(moment().subtract(121, 'days').format('YYYY-MM-DD')), new Date()];
        component.validateDateRange(range);
        expect(component.validDateRange).toBeTruthy();
    });

    it('should validate date range is false', () => {
        expect(component).toBeTruthy();

        expect(component.validDateRange).toBeTruthy();
        const range: Date[]= [new Date(moment().subtract(119, 'days').format('YYYY-MM-DD')), new Date()];
        component.validateDateRange(range);
        expect(component.validDateRange).toBeFalsy();
    });
});
