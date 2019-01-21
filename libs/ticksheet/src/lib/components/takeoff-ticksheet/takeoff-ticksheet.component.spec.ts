import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffTicksheetComponent } from './takeoff-ticksheet.component';
import { TicksheetTotalsComponent } from '../ticksheet-totals/ticksheet-totals.component';
import {
  DxDataGridModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxPopupModule,
  DxFormModule,
  DxButtonModule,
  DxListModule
} from 'devextreme-angular';

import { NgSelectModule } from '@ng-select/ng-select';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { By, DomSanitizer } from '@angular/platform-browser';
import {
  PersistConfigService,
  ToolsService,
  ConfigureMaterialFacade,
  EstimatesFacade,
  TicksheetService,
  lineItemsReducer,
  tickSheetInitialState as lineItemsInitialState
} from '@hcworkspace/persist';
import { of, Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { NewItemComponent } from '../new-item/new-item.component';
import { SearchItemComponent } from '../search-item/search-item.component';
import { DrawingsModule, DrawingsConfig } from '@hcworkspace/drawings';
import { StoreModule } from '@ngrx/store';
import { DataPersistence } from '@nrwl/nx';
import { provideMockActions } from '@ngrx/effects/testing';
import { EffectsModule } from '@ngrx/effects';

class TickSheetStub {
  getMockItems() {
    return null;
  }
  getMockSizes() {
    return null;
  }
  getConfiguredMaterials(id) {
    return null;
  }
}

class SanitizerStub {}

class ToolsStub {
  buildSimpleCommand() {}
  buildAddTakeoffCommand() {
    return { commandArgs: { takeoffId: 'takeoffId' } };
  }
  newGuid() {}
}

class ConfigureMaterialStub {}

describe('TakeoffTicksheetComponent', () => {
  let component: TakeoffTicksheetComponent;
  let fixture: ComponentFixture<TakeoffTicksheetComponent>;
  let inputEl: HTMLElement;
  let actions: Observable<any>;
  let estimatesStub: EstimatesFacade;
  let ConfigureStub: ConfigureMaterialFacade;
  estimatesStub = <any>{
    selectedEstimates$: of(['123'])
  };
  const mockAuditTrail = [
    {
      id: 'mockId',
      takeoffId: 'takeoffId',
      materialIcon: 'materialIcon',
      systemId: 'systemId',
      systemName: 'systemName',
      systemColor: 'systemColor',
      styleId: 'styleId',
      materialJointId: 'materialJointId',
      materialId: 'materialId',
      itemId: 'itemId',
      fittingEntryId: 'fittingEntryId',
      sizeId: 'sizeId',
      quantity: 1,
      unitPrice: 1,
      unitLabor: 1,
      priceTotal: 1,
      laborTotal: 1
    }
  ];

  ConfigureStub = <any>{
    loadedFlat$: of([]),
    allConfigureFlat$: of([]),
    allConfigureMaterialFlat$: of([]),
    allConfigureMaterialParts$: of([]),
    selectedSystemMaterial$: of({}),
    loadedConfigureMaterialParts$: of([]),
    takeoffItemPricing$: of([{ unitPrice: 1, unitLabor: 1, quantity: 1, priceTotal: 1, laborTotal: 1 }]),
    unloadPricing() {},
    loadAllFlat() {},
    createNewItem(item) {},
    selectConfigureMaterial(id) {},
    loadConfigureMaterialParts() {},
    resetSelectedMaterial() {}
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DxDataGridModule,
        DxSelectBoxModule,
        DrawingsModule,
        DxTextBoxModule,
        NgSelectModule,
        DxPopupModule,
        FormsModule,
        DxFormModule,
        DxButtonModule,
        DxListModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        StoreModule.forFeature('lineItems', lineItemsReducer, { initialState: lineItemsInitialState })
      ],
      declarations: [TakeoffTicksheetComponent, TicksheetTotalsComponent, NewItemComponent, SearchItemComponent],
      providers: [
        DataPersistence,
        provideMockActions(() => actions),
        { provide: PersistConfigService, useValue: {} },
        { provide: TicksheetService, useClass: TickSheetStub },
        { provide: EstimatesFacade, useFactory: () => estimatesStub },
        { provide: DomSanitizer, useClass: SanitizerStub },
        { provide: ToolsService, useClass: ToolsStub },
        { provide: ConfigureMaterialFacade, useValue: ConfigureStub },
        { provide: DrawingsConfig, useValue: {} }
      ]
    }).compileComponents();

  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    component = fixture.componentInstance;
    component.activeAuditTrail = mockAuditTrail;
    inputEl = fixture.debugElement.query(By.css('.card-body')).nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isGridClicked true on click event on grid', () => {
    const event = new Event('click', { bubbles: true });
    inputEl.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.isGridClicked).toBeTruthy();
  });

  it('should set isGridClicked false on click event outside of grid', () => {
    component.isGridClicked = true;
    document.dispatchEvent(new MouseEvent('click'));
    expect(component.isGridClicked).toBe(false);
  });

  it('should set cancel pending edits on click event outside of grid', () => {
    spyOn(component, 'cancelEdit');
    component.isGridClicked = false;
    document.dispatchEvent(new MouseEvent('click'));
    // expect(component.isGridClicked).toBe(false);
    expect(component.cancelEdit).toHaveBeenCalled();
  });

  it('should handle on new rows', () => {
    const event = { data: { takeoffid: null } };
    component.onInitNewRow(event);
    expect(component.addRowInit).toBeTruthy();
  });

  it('should handle add items', () => {
    const event = new Event('click', { bubbles: true });
    component.addItem(event);
    expect(component.addItemEvent).toBeTruthy();
  });

  // it('should start a new run', () => {
  //   spyOn(component, 'saveData');
  //   spyOn(component.takeoffTicksheetEvent, 'emit');
  //   const data = {
  //     data: {
  //       annotationGroupId: null,
  //       id: 'auditid1',
  //       itemId: 'itemid1',
  //       itemName: 'Length of Pipe (steel)',
  //       materialIcon: 'far fa-snowflake',
  //       materialId: 'steelid1',
  //       quantity: 100,
  //       sizeId: 'sizeid1',
  //       systemColor: '#5484ed',
  //       systemId: 'systemid1',
  //       systemName: 'Chilled Water',
  //       takeoffId: 'takeoffid1',
  //       type: 'length'
  //     }
  //   };
  //   component.startRun(data);

  //   expect(component.saveData).toHaveBeenCalled();
  //   expect(component.takeoffTicksheetEvent.emit).toHaveBeenCalled();
  // });

  // it('should open edit mode when a row is clicked', () => {
  //   spyOn(component.tickSheetDataGrid.instance, 'editRow');
  //   const event = {
  //     component: component.tickSheetDataGrid.instance,
  //     rowIndex: 0
  //   };
  //   component.rowClicked(event);
  //   expect(component.tickSheetDataGrid.instance.editRow).toHaveBeenCalled();
  //   expect(component.isGridClicked).toBeTruthy();
  // });

  // it('should call saveEditData when saveData is clicked', ()=>{
  //   spyOn(component.tickSheetDataGrid.instance, 'saveEditData');
  //   component.saveData();
  //   expect(component.tickSheetDataGrid.instance.saveEditData).toHaveBeenCalled();
  // })

  // it('should call cancelEditData when cancelEdit is clicked', ()=>{
  //   spyOn(component.tickSheetDataGrid.instance, 'cancelEditData');
  //   component.cancelEdit();
  //   expect(component.tickSheetDataGrid.instance.cancelEditData).toHaveBeenCalled();
  // })

  // it('should call deleteRow when deleteRow is clicked', ()=>{
  //   spyOn(component.tickSheetDataGrid.instance, 'deleteRow');
  //   spyOn(component.takeoffTicksheetEvent, 'emit');
  //   const row={data:{takeoffId: 'takeoffId'}};
  //   component.deleteRow(row);

  //   expect(component.tickSheetDataGrid.instance.deleteRow).toHaveBeenCalled();
  //   expect(component.takeoffTicksheetEvent.emit).toHaveBeenCalled();
  // })

  // it('should return false if record is not valid', () => {
  //   let result = component.isValidRecord(null);
  //   expect(result).toBeFalsy();

  //   result = component.isValidRecord({ systemId: '', materialId: '', itemId: '', sizeId: '' });
  //   expect(result).toBeFalsy();
  // });

  // it('should consolidate changes between old and new models', () => {
  //   const oldData = { item: 'item', item2: 'item2' };
  //   const newData = { item3: 'item3', item4: 'item4' };
  //   const result = component.consolidateChanges(oldData, newData);
  //   expect(result.item).toBeTruthy();
  //   expect(result.item2).toBeTruthy();
  //   expect(result.item3).toBeTruthy();
  //   expect(result.item4).toBeTruthy();
  // });

  // it('should update an existing record onRowUpdating', () => {
  //   const oldData = { item: 'item', item2: 'item2' };
  //   const newData = { item3: 'item3', item4: 'item4' };
  //   const event = { oldData: oldData, newData: newData };
  //   spyOn(component, 'updateRecord');

  //   component.onRowUpdating(event);
  //   expect(component.updateRecord).toHaveBeenCalled();
  // });

  // it('should save a new record onRowUpdating', () => {
  //   const data = { item: 'item', item2: 'item2', item3: 'item3', item4: 'item4' };
  //   const event = { data: data };
  //   spyOn(component, 'updateRecord');

  //   component.onRowUpdating(event);
  //   expect(component.updateRecord).toHaveBeenCalled();
  // });

  // it('should call save record on updateRecord', () => {
  //   const record = { itemId: 'itemid1' };
  //   spyOn(component, 'getItemById').and.returnValue({ itemName: 'itemName' });
  //   spyOn(component, 'getItemTypeById').and.returnValue('length');
  //   spyOn(component, 'saveRecord'); //obv change to real

  //   component.updateRecord(record);
  //   expect(component.saveRecord).toHaveBeenCalled();
  // });
});
