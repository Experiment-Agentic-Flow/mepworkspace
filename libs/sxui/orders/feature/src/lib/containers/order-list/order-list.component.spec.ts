import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MockComponent } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { OrderListComponent } from './order-list.component';
import { By } from '@angular/platform-browser';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';

describe('OrderListComponent', () => {
  let component: OrderListComponent;
  let fixture: ComponentFixture<OrderListComponent>;

  const projectsFacadeStub = {
    selectedProject$: of({})
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        OrderListComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(OrderListGridComponent)
      ],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set this.breadCrumbs$, when project is selected', () => {
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    projectsFacade.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);

    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const breadCrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);

    expect(breadCrumbComponent.breadcrumbList.length).toEqual(3);
  });

  it('should set this.breadCrumbs$ without projects link, when project is not selected', async () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of(undefined);

      fixture = TestBed.createComponent(OrderListComponent);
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
