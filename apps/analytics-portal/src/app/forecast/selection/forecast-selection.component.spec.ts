import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, tick, waitForAsync } from '@angular/core/testing';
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
import { of } from 'rxjs';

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
        jasmine.clock().install();
        jasmine.clock().mockDate(new Date());

        fixture = TestBed.createComponent(ForecastSelectionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
      jasmine.clock().uninstall();
      fixture.destroy();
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

    it('should run addFilter() and call getCommoditiesForDropdown()', () => {
        expect(component).toBeTruthy();
        spyOn(component, 'getCommoditiesForDropdown');

        component.ngOnInit();

        component.addFilter({ term: 'yes' });
        jasmine.clock().tick(501);
        expect(component.getCommoditiesForDropdown).toHaveBeenCalled();
    });

    it('should run onScrollToEnd() and call loadMore()', () => {
        expect(component).toBeTruthy();
        spyOn(component, 'loadMore');

        component.onScrollToEnd();
        expect(component.loadMore).toHaveBeenCalled();
    });

    it('should run onScroll() and call loadMore()', () => {
        expect(component).toBeTruthy();
        spyOn(component, 'loadMore');

        component.totalItems = 101;
        component.onScroll({ end: 98 });
        expect(component.loadMore).toHaveBeenCalled();
    });

    it('should run loadMore() and return', () => {
        expect(component).toBeTruthy();
        spyOn(component, 'getCommoditiesForDropdown');

        component.loading$.next(true);
        component.loadMore();
        expect(component.getCommoditiesForDropdown).not.toHaveBeenCalled();
    });

    it('should run loadMore() and call getCommoditiesForDropdown()', () => {
        expect(component).toBeTruthy();
        spyOn(component, 'getCommoditiesForDropdown');

        component.loading$.next(false);
        component.totalItems = 0;
        component.loadMore();
        expect(component.getCommoditiesForDropdown).toHaveBeenCalled();
    });

    it('should run getCommoditiesForDropdown() and call getCommodities()', () => {
        expect(component).toBeTruthy();
        spyOn(component.reportService, 'getCommodities').and.returnValue(of());

        component.getCommoditiesForDropdown(1);
        expect(component.reportService.getCommodities).toHaveBeenCalled();
    });
});
