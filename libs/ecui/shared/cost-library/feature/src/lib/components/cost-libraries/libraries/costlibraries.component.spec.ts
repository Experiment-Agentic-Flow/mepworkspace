import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { Router } from '@angular/router';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibrariesComponent } from './costlibraries.component';
import { ViewCostLibrariesComponent } from '../viewcostlibraries/viewcostlibraries.component';
import { ItemsContainerComponent } from '../../items/ItemsContainer/items-container.component';
import { ItemRowContainerComponent } from '../../items/ItemRowContainer/ItemRowContainerComponent';
import { TranslocoTestingModule } from '@jsverse/transloco';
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
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
      ],
      providers: [
        { provide: Store },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('btnClick', () => {
    it('should navigate to create route when btnClick is called', () => {
      const router = TestBed.inject(Router);
      const spy = jest.spyOn(router, 'navigate');
      component.btnClick();
      expect(spy).toHaveBeenCalledWith(['/libraries/costs/create']);
    });
  });

  describe('setLoaderStatus', () => {
    it('should emit loader status and update showAlert when setLoaderStatus is called with showAlert false', () => {
      jest.spyOn(component.loaderStatus, 'emit');
      component.setLoaderStatus({ showLoader: true, showAlert: false });
      expect(component.loaderStatus.emit).toHaveBeenCalledWith({ showLoader: true });
      expect(component.showAlert).toBe(false);
    });

    it('should emit loader status and set showAlert to true when setLoaderStatus is called with showAlert true', () => {
      jest.spyOn(component.loaderStatus, 'emit');
      component.setLoaderStatus({ showLoader: false, showAlert: true });
      expect(component.loaderStatus.emit).toHaveBeenCalledWith({ showLoader: false });
      expect(component.showAlert).toBe(true);
    });
  });

  describe('newCostLibraryFromScratch', () => {
    it('should navigate to create route when newCostLibraryFromScratch is called', () => {
      const router = TestBed.inject(Router);
      const spy = jest.spyOn(router, 'navigate');
      component.newCostLibraryFromScratch();
      expect(spy).toHaveBeenCalledWith(['/libraries/costs/create']);
    });
  });

  describe('closeAlert', () => {
    it('should navigate to libraries and clear alert flags when closeAlert is called', () => {
      const router = TestBed.inject(Router);
      const spy = jest.spyOn(router, 'navigate');
      component.isNotFound = true;
      component.isTimeOut = true;

      component.closeAlert();

      expect(spy).toHaveBeenCalledWith(['/libraries']);
      expect(component.isNotFound).toBe(false);
      expect(component.isTimeOut).toBe(false);
    });
  });
});
