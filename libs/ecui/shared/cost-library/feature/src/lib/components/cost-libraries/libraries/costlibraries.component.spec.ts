import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibrariesComponent } from './costlibraries.component';
import { ViewCostLibrariesComponent } from '../viewcostlibraries/viewcostlibraries.component';
import { ItemsContainerComponent } from '../../items/ItemsContainer/items-container.component';
import { ItemRowContainerComponent } from '../../items/ItemRowContainer/ItemRowContainerComponent';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { costLibrariesFacadeStub } from '../viewcostlibraries/viewcostlibraries.component.spec';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import {
  ItemFormItemRowComponent,
  ItemFormGrandRowComponent,
  ItemFormCostRowComponent,
} from '@hcworkspace/ecui/shared/components';
import { WbsRowComponent } from '@hcworkspace/ecui/shared/components';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('CostLibrariesComponent', () => {
  let component: CostLibrariesComponent;
  let fixture: ComponentFixture<CostLibrariesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CostLibrariesComponent,
        ViewCostLibrariesComponent,
        WbsRowComponent,
        ItemsContainerComponent,
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        ItemFormCostRowComponent,
      ],
      imports: [
        RouterTestingModule.withRoutes([{ path: 'libraries/costs/create', component: CostLibrariesComponent }]),
        UiCommonModule,
        FormsModule,
        BrowserModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
      ],
      providers: [
        { provide: Store },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('btnClick', () => {
    it('should do action on buttonClick', () => {
      const buttonclick = "/libraries/costs/create";
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');
      component.btnClick();
      expect(spy).toHaveBeenCalledWith([buttonclick]);
    });
  });

  describe('setLoaderStatus', () => {
    it('should emit loader status for deletion', () => {
      spyOn(component.loaderStatus, 'emit');
      component.setLoaderStatus({ showLoader: true, showAlert: false });
      expect(component.loaderStatus.emit).toHaveBeenCalled();
      expect(component.showAlert).toBeFalsy();
    });
  });

  describe('newCostLibraryFromScratch', () => {
    it('should do action on newCostLibraryFromScratch', () => {
      const buttonclick = "/libraries/costs/create";
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');
      component.newCostLibraryFromScratch();
      expect(spy).toHaveBeenCalledWith([buttonclick]);
    });
  });

  describe('closeAlert', () => {
    it('should do action on closebuttonClick', () => {
      const translate = TestBed.inject(TranslocoService);
      let comp = new CostLibrariesComponent(undefined, translate, undefined);
      const buttonclick = "/libraries";
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');

      let route = new ActivatedRoute();
      route.snapshot = new ActivatedRouteSnapshot();
      route.snapshot.queryParams = {isNotFound : 'true', isTimeOut : 'true'};
      comp = new CostLibrariesComponent(router, translate, route);

      component.closeAlert();
      expect(spy).toHaveBeenCalledWith([buttonclick]);
      expect(component.isNotFound).toBeFalsy();
      expect(component.isTimeOut).toBeFalsy();

    });
  });
});
