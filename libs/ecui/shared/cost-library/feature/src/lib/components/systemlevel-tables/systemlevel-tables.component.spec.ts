import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection, signal, Signal } from '@angular/core';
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
  getFlagStatus (flagName: string) { const flag: Signal<boolean> = signal(true); return flag; }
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
    it('should subscribe to facade loaded$ when URL ends with system-tables', () => {
      const facade = TestBed.inject(CostLibrariesFacade);
      const loadedSpy = jest.spyOn(facade, 'loaded$', 'get').mockReturnValue(of(true));
      component.ngAfterViewInit();
      expect(loadedSpy).toHaveBeenCalled();
    });
  });

  describe('clickSystemTable', () => {
    it('should navigate to the given route when a system table is clicked', () => {
      const spy = jest.spyOn(component.router, 'navigate');
      component.clickSystemTable({ route: 'home' });
      expect(spy).toHaveBeenCalledWith(['home']);
    });
  });

  describe('onKeyUpSystemTable', () => {
    it('should not navigate when a non-activating key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Delete });
      const spy = jest.spyOn(component.router, 'navigate');
      component.onKeyUpSystemTable(event, { route: 'home' });
      expect(spy).not.toHaveBeenCalled();
    });

    it('should navigate and suppress the event when Space key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Space });
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const spy = jest.spyOn(component.router, 'navigate');
      component.onKeyUpSystemTable(event, { route: 'home' });
      expect(spy).toHaveBeenCalledWith(['home']);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should navigate and suppress the event when Enter key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Enter });
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const spy = jest.spyOn(component.router, 'navigate');
      component.onKeyUpSystemTable(event, { route: 'home' });
      expect(spy).toHaveBeenCalledWith(['home']);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

});

