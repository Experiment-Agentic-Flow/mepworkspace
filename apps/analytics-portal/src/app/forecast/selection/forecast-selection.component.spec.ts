import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockErrorService } from '../../../testing/mocks/mock-error.service';
import { MockReportsService } from '../../../testing/mocks/mock-reports.service';
import * as moment from 'moment';
import { MockStateService } from '../../../../src/testing/mocks/mock-state.service';
import { ErrorService } from '../../services/error.service';
import { ReportsService } from '../../services/reports.service';
import { StateService } from '../../services/state.service';
import { ForecastSelectionComponent } from './forecast-selection.component';
import { of, Subscription  } from 'rxjs';

// describe('ForecastSelectionComponent', () => {
//     let component: ForecastSelectionComponent;
//     let fixture: ComponentFixture<ForecastSelectionComponent>;

//     beforeEach(
//         waitForAsync(() => {
//         TestBed.configureTestingModule({
//             declarations: [ForecastSelectionComponent],
//             providers: [
//                 { provide: StateService, useClass: MockStateService },
//                 { provide: ErrorService, useClass: MockErrorService },
//                 { provide: ReportsService, useClass: MockReportsService }
//             ],
//             imports: [OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
//         }).compileComponents();
//         })
//     );

//     beforeEach(() => {
//         jest.useFakeTimers();
//         jest.setSystemTime(new Date());

//         fixture = TestBed.createComponent(ForecastSelectionComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     afterEach(() => {
//       jest.useRealTimers();
//       fixture.destroy();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should run submit() and get response', () => {
//         expect(component).toBeTruthy();
//         jest.spyOn(component.embedReport, 'emit').mockImplementation(() => {});

//         component.submit();
//         fixture.detectChanges();

//         expect(component.embedReport.emit).toHaveBeenCalled();
//     });

//     it('should run addFilter() and call getCommoditiesForDropdown()', () => {
//         expect(component).toBeTruthy();
//         jest.spyOn(component, 'getCommoditiesForDropdown').mockImplementation((n: number) => {
//           return of().subscribe(); // Returns a Subscription
//         });

//         component.ngOnInit();

//         component.addFilter({ term: 'yes' });
//         jest.advanceTimersByTime(501);
//         expect(component.getCommoditiesForDropdown).toHaveBeenCalled();
//     });

//     it('should run onScrollToEnd() and call loadMore()', () => {
//         expect(component).toBeTruthy();
//         jest.spyOn(component, 'loadMore').mockImplementation(() => {});

//         component.onScrollToEnd();
//         expect(component.loadMore).toHaveBeenCalled();
//     });

//     it('should run onScroll() and call loadMore()', () => {
//         expect(component).toBeTruthy();
//         jest.spyOn(component, 'loadMore').mockImplementation(() => {});

//         component.totalItems = 101;
//         component.onScroll({ end: 98 });
//         expect(component.loadMore).toHaveBeenCalled();
//     });

//     it('should run loadMore() and return', () => {
//         expect(component).toBeTruthy();
//         jest.spyOn(component, 'getCommoditiesForDropdown').mockImplementation((n: number) => {
//           return of().subscribe(); // Returns a Subscription);
//         });
//         component.loading$.next(true);
//         component.loadMore();
//         expect(component.getCommoditiesForDropdown).not.toHaveBeenCalled();
//     });

//     it('should run loadMore() and call getCommoditiesForDropdown()', () => {
//         expect(component).toBeTruthy();
//         jest.spyOn(component, 'getCommoditiesForDropdown').mockImplementation((n: number) => {
//           return of().subscribe(); // Returns a Subscription);
//         });

//         component.loading$.next(false);
//         component.totalItems = 0;
//         component.loadMore();
//         expect(component.getCommoditiesForDropdown).toHaveBeenCalled();
//     });

//     it('should run getCommoditiesForDropdown() and call getCommodities()', () => {
//         expect(component).toBeTruthy();
//         jest.spyOn(component.reportService, 'getCommodities').mockReturnValue(of());

//         component.getCommoditiesForDropdown(1);
//         expect(component.reportService.getCommodities).toHaveBeenCalled();
//     });
// });
