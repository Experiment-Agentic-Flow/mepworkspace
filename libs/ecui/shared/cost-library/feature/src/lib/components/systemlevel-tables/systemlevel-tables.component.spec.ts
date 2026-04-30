import { ComponentFixture, TestBed } from '@angular/core/testing';

import { input, provideZoneChangeDetection, Signal } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { SystemlevelTablesComponent } from './systemlevel-tables.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CostLibrariesFacade, CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import { CostTypeTableComponent } from '@hcworkspace/ecui/shared/cost-types/feature';
import { Sign } from 'crypto';


const costLibraryServiceStub = <any>{
  checkWbsTypeIsInUse() {
    return of([]);
  },
  checkWbsTypeIsInUseAndOnline() {
    return of([]);
  }
}

const featureFlagsApiStub = {
  get featureFlagData$() {
    return of({ Twine_LaborRateTables: true })
  },
  get flagsLoaded$() {
    return of(true)
  },
  getFlagStatus (flagName: string) { const flag: Signal<boolean> = input(true); return flag; }
};

//TODO: Random build failure issue
describe('SystemlevelTablesComponent', () => {
  let component: SystemlevelTablesComponent;
  let fixture: ComponentFixture<SystemlevelTablesComponent>;

  const costLibrariesFacadeStub = <any>{
    get allCostlibraries$() {
      return of([
        { id: 1, name: 'CL1', isOnline: true },
        { id: 2, name: 'CL2', isOnline: true },
      ]);
    },
    get loadError$() {
      return of('error');
    },
    get loaded$() {
      return of(true);
    },
    updateCostLibrary: () => {},
    deleteCostLibrary: () => {},
    loadAll() {},
    costLibrariesWithCostCenters: () => {},
    clearCostLibraryError: () => {},
  };


  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        SystemlevelTablesComponent,
      ],
      imports: [
        RouterTestingModule,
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
        StoreModule.forRoot({}),
        RouterTestingModule.withRoutes([
          { path: 'libraries/cost-types/list', component: CostTypeTableComponent }
        ])

      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: Router, useValue: { url: "something/system-tables", navigate: (path) => {} }},
        { provide: ActivatedRoute, useValue: { snapshot: { url: [{ path: 'wbsType' }] } } },
        provideZoneChangeDetection()
      ]

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemlevelTablesComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngAfterViewInit', () => {
    it('ngAfterViewInit', () => {
      const spy = spyOn(component, "scrollToSystemTables");
      component.ngAfterViewInit();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('clickSystemTable', () => {
    it('clickSystemTable', () => {
      const spy = spyOn(component.router, "navigate");
      component.clickSystemTable( { route: "home"});
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyUpSystemTable', () => {
    it('onKeyUpSystemTable', () => {
      let event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Delete});
      const spy = spyOn(component.router, 'navigate');
      component.onKeyUpSystemTable(event, { route: "home"});
      expect(spy).not.toHaveBeenCalled();

      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Space});
      component.onKeyUpSystemTable(event, { route: "home"});
      expect(spy).toHaveBeenCalled();
    });
  });

});

