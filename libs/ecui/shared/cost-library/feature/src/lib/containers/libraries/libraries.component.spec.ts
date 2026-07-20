import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import {
  BsConfirmModalComponent,
  BsDropdownComponent,
  BsSimpleModalComponent,
  ComboTitleComponent,
  SectionHeaderComponent,
  SpinnerComponent,
  TextInputErrorComponent,
  TitleBarService,
} from '@hcworkspace/ecui/ui-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { CreateCostlibraryComponent } from '../../components/cost-libraries/createcostlibrary/createcostlibrary.component';
import { CostLibrariesComponent } from '../../components/cost-libraries/libraries/costlibraries.component';
import { ViewCostLibrariesComponent } from '../../components/cost-libraries/viewcostlibraries/viewcostlibraries.component';
import { costLibrariesFacadeStub } from '../../components/cost-libraries/viewcostlibraries/viewcostlibraries.component.spec';
import { SystemlevelTablesComponent } from '../../components/systemlevel-tables/systemlevel-tables.component';
import { LibrariesComponent } from './libraries.component';

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;
  let titleBarService: TitleBarService;

  const licenseFacadeStub = {
    get featureFlagData$() {
      return of();
    },
    get flagsLoaded$() {
      return of(true);
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        LibrariesComponent,
        CostLibrariesComponent,
        ViewCostLibrariesComponent,
        SystemlevelTablesComponent,
        MockComponent(BsDropdownComponent),
        SpinnerComponent,
        BsConfirmModalComponent,
        BsSimpleModalComponent,
        SectionHeaderComponent,
        TextInputErrorComponent,
      ],
      imports: [
        RouterTestingModule,
        BrowserModule,
        ComboTitleComponent,
        FormsModule,
        HttpClientModule,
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
        CreateCostlibraryComponent,
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: CostLibraryConfig, useValue: {} },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    titleBarService = TestBed.inject(TitleBarService);
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('showLoader state', () => {
    it('should set showLoader to true when initialized', () => {
      component.showLoader = false;
      component.ngOnInit();
      expect(component.showLoader).toBe(true);
    });

    it('should set showLoader to true when loaderStatusChanged is called with showLoader true', () => {
      component.showLoader = false;
      component.loaderStatusChanged({ showLoader: true });
      expect(component.showLoader).toBe(true);
    });

    it('should set showLoader to false when loaderStatusChanged is called with showLoader false', () => {
      component.showLoader = true;
      component.loaderStatusChanged({ showLoader: false });
      expect(component.showLoader).toBe(false);
    });
  });

  describe('title bar setup', () => {
    it('should configure title bar with Name mode and translated title when setupTitleBarItem runs', () => {
      jest.spyOn(titleBarService, 'setTitleBarItem');
      component.setupTitleBarItem();
      expect(titleBarService.titleBarMode).toBe('name');
      expect(titleBarService.setTitleBarItem).toHaveBeenCalledWith(expect.objectContaining({ id: '' }));
    });

    it('should clear title bar when destroyed', () => {
      jest.spyOn(titleBarService, 'clear');
      component.ngOnDestroy();
      expect(titleBarService.clear).toHaveBeenCalledTimes(1);
    });
  });
});
