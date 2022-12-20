import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqTradeDto, LabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SnackbarService, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LabEqDbTableComponent } from '../../components/labeq-db-table/labeq-db-table.component';
import { LabEqItem } from '../../models/labeqitemrow';
import { MockComponent } from 'ng-mocks';
import { LabEqDatabaseTablesContainer } from './db-tables-container';

describe('LabEqDatabaseTablesContainer', () => {
    let component: LabEqDatabaseTablesContainer;
    let fixture: ComponentFixture<LabEqDatabaseTablesContainer>;

    const LabEqDbFacadeStub = <any>{
        get databases$() {
            return of([]);
        },
        get selectedDbId$() {
            return of('test-id');
        },
        createTrade: () => { },
        updateTrade: () => { },
        deleteTrade: () => { },

        createCrew: () => { },
        updateCrew: () => { },
        deleteCrewById: () => { },

        createBlendedRateTable: () => { },
        updateBlendedRateTable: () => { },
        deleteBlendedRateTableById: () => { },

        createRatetable: () => { },
        updateRatetable: () => { },
        deleteRatetableById: () => { },
    };

    const snackBarServiceStub = <any>{
        show() { },
        clearEntry() { }
    };

    const licenseFacadeStub = {
        get featureFlagData$() { return of({ Twine_LaborRate: true }) },
        get flagsLoaded$() { return of(true) }
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            declarations: [
                LabEqDatabaseTablesContainer,
                MockComponent(LabEqDbTableComponent)
            ],
            imports: [
                UtilsCommonModule,
                UiCommonModule,
                FormsModule,
                HttpClientModule,
                TranslocoTestingModule,
                TranslocoLocaleModule.init(),
                StoreModule.forRoot({})
            ],
            providers: [
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
                { provide: Store },
                { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
                { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
                { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
                { provide: SnackbarService, useFactory: () => snackBarServiceStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LabEqDatabaseTablesContainer);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call createTrade when OnTradeCreateItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'createTrade');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnTradeCreateItem(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqTradeDto>item);
    });


    it('should call updateTrade when OnUpdateItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'updateTrade');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnTradeUpdateItem(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqTradeDto>item);
    });

    it('should call deleteTrade when OnTradeDeleteItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'deleteTrade');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnTradeDeleteItem(item.id);
        expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });


    it('should call createLabEqCrew when OnCrewCreateItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'createCrew');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnCrewCreateItem(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });


    it('should call updateLabEqCrew when OnCrewUpdateItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'updateCrew');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnCrewUpdateItem(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });

    it('should call deleteLabEqCrewById when OnCrewDeleteItem', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'deleteCrewById');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnCrewDeleteItem(item.id);
        expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });

    //BlendedRateTable
    it('should call BlendedRateTable when OnBlendedRateTableCreate', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'createBlendedRateTable');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnBlendedRateTableCreate(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqBlendedRateTableDto>item);
    });


    it('should call updateLabEqCrew when OnBlendedRateTableUpdate', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'updateBlendedRateTable');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnBlendedRateTableUpdate(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqBlendedRateTableDto>item);
    });

    it('should call deleteLabEqCrewById when OnBlendedRateTableDelete', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'deleteBlendedRateTableById');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnBlendedRateTableDelete(item.id);
        expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });

    //Ratetables
    it('should call createLabEqRatetable when OnRatetableCreate', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'createRatetable');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnRatetableCreate(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqRateTableDto>item);
    });


    it('should call updateLabEqRatetable when OnRatetableUpdate', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'updateRatetable');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnRatetableUpdate(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqRateTableDto>item);
    });

    it('should call deleteRatetableById when OnRatetableDelete', () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, 'deleteRatetableById');
        const item = <LabEqItem>{
            id: 'test-1',
            name: 'test-item-name',
            code: 'item-code'
        }
        component.OnRatetableDelete(item.id);
        expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });

});