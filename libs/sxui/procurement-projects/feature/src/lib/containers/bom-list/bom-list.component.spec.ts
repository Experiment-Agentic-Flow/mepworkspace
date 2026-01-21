import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { BomListGridComponent } from '../../components/bom-list-grid/bom-list-grid.component';

import { BomListComponent } from './bom-list.component';
import { RouterTestingModule } from '@angular/router/testing';
import { BomComponent } from '../bom/bom.component';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

describe('BomListComponent', () => {
  let component: BomListComponent;
  let fixture: ComponentFixture<BomListComponent>;

  const ordersFacadeStub = MockService(OrdersFacade, {
    ordersBreadcrumbs$: EMPTY,
  });
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        RouterTestingModule.withRoutes([{ path: 'bom', component: MockComponent(BomComponent) }]),
      ],
      declarations: [BomListComponent, MockComponent(MepBreadcrumbComponent), MockComponent(BomListGridComponent)],
      providers: [
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should populate this.breadcrumbs$', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.ordersBreadcrumbs$ = of([{id:'test-id', name:'test-name', path:'test-path'}]);

      fixture = TestBed.createComponent(BomListComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadCrumbComponent = fixture.debugElement
          .query(By.directive(MepBreadcrumbComponent))
          .injector.get(MepBreadcrumbComponent);

      expect(breadCrumbComponent.breadcrumbList.length).toEqual(1);
    });
  });

  describe('onItemSelected', () => {
    it('should change breadcrumbs when ', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'ordersBreadcrumbsChanged');

      fixture.componentInstance.onItemSelected(2);

      expect(ordersFacade.ordersBreadcrumbsChanged).toHaveBeenCalled();
    });
  });
});
