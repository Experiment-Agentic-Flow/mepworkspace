import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffTicksheetComponent } from './takeoff-ticksheet.component';
import { LogsFacade } from '@hcworkspace/logger';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { By, DomSanitizer } from '@angular/platform-browser';
import {
  PersistConfigService,
  ToolsService,
  EstimatesFacade,
  TicksheetService,
  PicklistsFacade,
  TakeoffFacade
} from '@hcworkspace/persist';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { DrawingsConfig, DrawingsFacade } from '@hcworkspace/drawings';
import { DataPersistence } from '@nrwl/nx';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input } from '@angular/core';
import { JobItemComponent } from '../job-item/job-item.component';
import { NewSizeComponent } from '../new-size/new-size.component';
import { Store } from '@ngrx/store';
import { cold } from 'jasmine-marbles';
import { HotkeysService } from 'angular2-hotkeys';

@Component({ selector: 'mep-new-item', template: '' })
class MepNewItemTestDoubleComponent {
  @Input() newItemName;
}

@Component({ selector: 'mep-search-item', template: '' })
class MepSearchItemTestDoubleComponent {}

@Component({ selector: 'mep-drawingselect', template: '' })
class MepDrawingSelectTestDoubleComponent {}

@Component({ selector: 'mep-takeoffinstruct', template: '' })
class MepTakeoffInstructTestDoubleComponent {}

@Component({ selector: 'mep-drawing-scale', template: '' })
class MepDrawingScaleTestDoubleComponent {
  @Input() activeDrawing;
  @Input() showInstructions;
  @Input() calculatedScale;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'ng-select', template: '' })
class NgSelectTestDoubleComponent {
  @Input() items;
  @Input() addTag;
}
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
  searchItemProvided(name) {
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

describe('TakeoffTicksheetComponent', () => {
  let component: TakeoffTicksheetComponent;
  let fixture: ComponentFixture<TakeoffTicksheetComponent>;
  let inputEl: HTMLElement;
  let estimatesStub: EstimatesFacade;
  let drawingsFacadeStub: DrawingsFacade;
  let takeoffFacadeStub: TakeoffFacade;
  let logsFacadeStub: LogsFacade;
  const store: Store<any> = <any>{
    select: () => {}
  };

  estimatesStub = <any>{
    selectedEstimates$: of(['123'])
  };

  drawingsFacadeStub = <any>{
    activeDrawingScale$: of({})
  };

  takeoffFacadeStub = <any>{
    allTakeoff$: of([]),
    auditTrail$: of([]),
    CollapseTicksheetPanel(x: boolean) {},
    onCollapseTicksheetPanel: of({})
  };

  logsFacadeStub = <any>{
    saveLog() {}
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
      laborTotal: 1,
      picklistId: '1',
      estimateId: '2',
      manufacturerName: 'manufacturer'
    }
  ];

  const picklistFacadeStub = <any>{
    allPicklistParts$: of([]),
    allPicklists$: of([]),
    takeoffPicklistId$: of({}),
    unloadPricing() {},
    loadPickListParts() {},
    selectTakeoffPicklist() {},
    resetSelectedPicklist() {},
    loadedFlatSystems$: of([]),
    allFlatSystems$: of([]),
    takeoffItemPricing$: of([])
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, FormsModule, DevextremeTestDoublesModule],
      declarations: [
        JobItemComponent,
        NewSizeComponent,
        TakeoffTicksheetComponent,
        MepNewItemTestDoubleComponent,
        MepSearchItemTestDoubleComponent,
        NgSelectTestDoubleComponent,
        MepDrawingSelectTestDoubleComponent,
        MepTakeoffInstructTestDoubleComponent,
        MepDrawingScaleTestDoubleComponent
      ],
      providers: [
        { provide: Store, useFactory: () => store },
        DataPersistence,
        { provide: PersistConfigService, useValue: {} },
        { provide: TicksheetService, useClass: TickSheetStub },
        { provide: EstimatesFacade, useFactory: () => estimatesStub },
        { provide: DomSanitizer, useClass: SanitizerStub },
        { provide: ToolsService, useClass: ToolsStub },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: DrawingsConfig, useValue: {} },
        { provide: HotkeysService, useFactory: () => ({ add: () => {} }) }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    component = fixture.componentInstance;
    component.activeAuditTrail = <any>mockAuditTrail;
    inputEl = fixture.debugElement.query(By.css('.card-body')).nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {});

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
    component.activeCommand = null;
    component.isEditing = true;
    document.dispatchEvent(new MouseEvent('click'));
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

  it('should lookup the fitting item to include the material name as part of the emitted data', done => {
    component.items = [
      <any>{ fittingEntryId: 1, materialName: 'Copper' },
      <any>{ fittingEntryId: 2, materialName: 'Steel' }
    ];
    component.activeDrawing = {};

    component.takeoffTicksheetDataEvent.subscribe(data => {
      expect(data.materialName).toEqual('Copper');
      done();
    });

    component.saveRecord({ id: 'id', fittingEntryId: 1 });
  });

  it('should lookup the fitting item to include the item type as part of the emitted data', done => {
    component.items = [<any>{ fittingEntryId: 1, product: 'pipe' }, <any>{ fittingEntryId: 2, product: 'elbow' }];
    component.activeDrawing = {};

    component.takeoffTicksheetDataEvent.subscribe(data => {
      expect(data.itemType).toEqual('elbow');
      done();
    });

    component.saveRecord({ id: 'id', fittingEntryId: 2 });
  });

  it('should lookup the manufacturer name to include the manufacturer as part of the emitted data', done => {
    component.items = [
      <any>{ fittingEntryId: 1, product: 'pipe', manufacturerName: 'manufacturer 1' },
      <any>{ fittingEntryId: 2, product: 'elbow', manufacturerName: 'manufacturer 2' }
    ];
    component.activeDrawing = {};

    component.takeoffTicksheetDataEvent.subscribe(data => {
      expect(data.manufacturerName).toEqual('manufacturer 2');
      done();
    });

    component.saveRecord({ id: 'id', fittingEntryId: 2 });
  });

  it('should emit a drawing selected event on drawing selected', () => {
    spyOn(component.drawingSelectedEvent, 'emit');
    component.onDrawingSelected(null);
    expect(component.drawingSelectedEvent.emit).toHaveBeenCalled();
  });

  it('createCustomItem should make search visible', () => {
    spyOn(component.ticksheetService, 'searchItemProvided').and.callThrough();
    component.createCustomItem('itemName', 'picklistId');
    expect(component.ticksheetService.searchItemProvided).toHaveBeenCalled();
    expect(component.searchVisible).toBeTruthy();
  });

  // it('onloadPriceAndLabor is called with initNewRun true, start a new run', () => {
  //   spyOn(component, 'startRun').and.callThrough();
  //   component.initNewRun = true;
  //   component.onloadPriceAndLabor();
  //   expect(component.startRun).toHaveBeenCalled();
  //   expect(component.initNewRun).toBeFalsy();
  //   expect(component.runPending).toBeFalsy();
  // });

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
