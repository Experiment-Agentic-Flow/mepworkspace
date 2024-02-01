import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MockComponent, MockDirective } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuoteAndOrderListComponent } from './quote-and-order-list.component';
import { By } from '@angular/platform-browser';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';
import { StateService } from '../../application-services/state.service';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { of } from 'rxjs';

describe('QuoteAndOrderListComponent', () => {
  let component: QuoteAndOrderListComponent;
  let fixture: ComponentFixture<QuoteAndOrderListComponent>;

  beforeEach(async () => {
    const stateServiceStub = {
      selectedProject$: of({}),
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [
        QuoteAndOrderListComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(OrderListGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub }
      ],
    }).compileComponents();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(QuoteAndOrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set this.breadCrumbs$, when project is selected', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);

    fixture = TestBed.createComponent(QuoteAndOrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const breadCrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);

    expect(breadCrumbComponent.breadcrumbList.length).toEqual(3);
  });

  it('should set this.breadCrumbs$ without projects link, when project is not selected', async () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of(undefined);

    fixture = TestBed.createComponent(QuoteAndOrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnInit();

    const breadCrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);

    expect(breadCrumbComponent.breadcrumbList.length).toEqual(3);
    expect(breadCrumbComponent.breadcrumbList[1].name).toEqual(undefined);
  });
});
