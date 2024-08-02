import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LabEqDbDto, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SnackbarService, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { LabEqDbTableComponent } from '../../components/labeq-db-table/labeq-db-table.component';
import { LabEqDatabasesContainer } from './labeqdb.container';
import { LabEqItem } from '../../models/labeqitemrow';
import { MockComponent } from 'ng-mocks';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqDatabaseTablesContainer } from '../db-tables-container/db-tables-container';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('LabEqDatabasesContainer', () => {
    let component: LabEqDatabasesContainer;
    let fixture: ComponentFixture<LabEqDatabasesContainer>;

    const LabEqDbFacadeStub = <any>{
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
        get featureFlagData$() { return of({ Twine_LaborRate: true }) },
        get flagsLoaded$() { return of(true) }
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
            declarations: [
                LabEqDatabasesContainer,
                MockComponent(LabEqDbTableComponent)
            ],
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
                StoreModule.forRoot({})
            ],
            providers: [
                        { provide: Store },
                { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
                { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
                { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
                { provide: SnackbarService, useFactory: () => snackBarServiceStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LabEqDatabasesContainer);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call createLabEqDb when OnCreateItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'createLabEqDb');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        const spy = spyOn(component, 'onEditItem');
        component.onCreateItem(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqDbDto>item);
        expect(spy).toHaveBeenCalledWith(item);
    });


    it('should call updateLabEqDb when OnUpdateItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'updateLabEqDb');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.onUpdateItem(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqDbDto>item);
    });

    it('should call updateLabEqDb when OnDeleteItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'deleteLabEqDb');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.onDeleteItem(item.id);
        expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });

    it('should call setSelectedDbId when onEditItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'setSelectedDbId');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.onEditItem(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });

});