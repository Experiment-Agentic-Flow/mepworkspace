import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { BsConfirmModalComponent, BsDropdownComponent, BsSimpleModalComponent, ComboTitleComponent, SectionHeaderComponent, SpinnerComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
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

  const licenseFacadeStub = {
    get featureFlagData$() {
      return of();
    },
    get flagsLoaded$() {
      return of(true);
    }
  };

  beforeEach(async() => {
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
        TextInputErrorComponent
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
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({})
      ],
      providers: [
        CreateCostlibraryComponent,
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: CostLibraryConfig, useValue: {} },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should set showLoader to true when ngOnInit runs', () => {
      component.ngOnInit();
      expect(component.showLoader).toBeTruthy();
    });
  });
});
