import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LabEqDbDto, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SnackbarService, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { LabEqDbTableComponent } from '../../components/labeq-db-table/labeq-db-table.component';
import { LabEqDatabasesContainer } from './labeqdb.container';
import { LabEqItem } from '../../models/lab-eq-item.interface';
import { MockComponent } from 'ng-mocks';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqDatabaseTablesContainer } from '../db-tables-container/db-tables-container';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('LabEqDatabasesContainer', () => {
  let component: LabEqDatabasesContainer;
  let fixture: ComponentFixture<LabEqDatabasesContainer>;
  let facadeStub: LabEqDbsFacade;
  let router: Router;

  const labEqDbFacadeStub = <any>{
    get databases$() {
      return of([]);
    },
    createLabEqDb: () => { },
    updateLabEqDb: () => { },
    deleteLabEqDb: () => { },
    setSelectedDbId: () => { },
  };

  const snackBarServiceStub = <any>{
    show() { },
    clearEntry() { }
  };

  const featureFlagsApiStub = {
    get featureFlagData$() {
      return of({ Twine_LaborRateTables: true });
    },
    get flagsLoaded$() {
      return of(true);
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UtilsCommonModule,
        UiCommonModule,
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
        RouterTestingModule.withRoutes([{ path: 'labor/fleets/f1', component: LabEqDatabaseTablesContainer }]),
        StoreModule.forRoot({}),
        LabEqDatabasesContainer,
        MockComponent(LabEqDbTableComponent)
      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: LabEqDbsFacade, useFactory: () => labEqDbFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(LabEqDatabasesContainer);
    component = fixture.componentInstance;
    facadeStub = TestBed.inject(LabEqDbsFacade);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onCreateItem', () => {
    it('should call createLabEqDb and navigate to item tables when onCreateItem is called', () => {
      const createSpy = jest.spyOn(facadeStub, 'createLabEqDb');
      const setSelectedSpy = jest.spyOn(facadeStub, 'setSelectedDbId');
      const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      };

      component.onCreateItem(item);

      expect(createSpy).toHaveBeenCalledWith(<LabEqDbDto>item);
      expect(setSelectedSpy).toHaveBeenCalledWith(item.id);
      expect(navigateSpy).toHaveBeenCalledWith(['labor/tables/' + item.id]);
    });
  });

  describe('onUpdateItem', () => {
    it('should call updateLabEqDb with the item when onUpdateItem is called', () => {
      const updateSpy = jest.spyOn(facadeStub, 'updateLabEqDb');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      };

      component.onUpdateItem(item);

      expect(updateSpy).toHaveBeenCalledWith(<LabEqDbDto>item);
    });
  });

  describe('onDeleteItem', () => {
    it('should call deleteLabEqDb with the item id when onDeleteItem is called', () => {
      const deleteSpy = jest.spyOn(facadeStub, 'deleteLabEqDb');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      };

      component.onDeleteItem(item.id);

      expect(deleteSpy).toHaveBeenCalledWith(item.id);
    });
  });

  describe('onEditItem', () => {
    it('should call setSelectedDbId and navigate to item tables when onEditItem is called', () => {
      const setSelectedSpy = jest.spyOn(facadeStub, 'setSelectedDbId');
      const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      };

      component.onEditItem(item);

      expect(setSelectedSpy).toHaveBeenCalledWith(item.id);
      expect(navigateSpy).toHaveBeenCalledWith(['labor/tables/' + item.id]);
    });
  });

});