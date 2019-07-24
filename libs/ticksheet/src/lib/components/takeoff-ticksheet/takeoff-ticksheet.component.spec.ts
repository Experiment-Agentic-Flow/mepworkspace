import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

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
import { of, BehaviorSubject } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { DrawingsConfig, DrawingsFacade, EditDrawingOrder, DrawingSelectComponent } from '@hcworkspace/drawings';
import { DataPersistence } from '@nrwl/nx';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { HotkeysService } from 'angular2-hotkeys';
import { MockComponent } from 'ng-mocks';

@Component({ selector: 'mep-job-item', template: '' })
class MepJobItemTestDoubleComponent {
  @Input() jobItem;
  @Input() sizeLov;
}

@Component({ selector: 'mep-new-size', template: '' })
class MepNewSizeTestDoubleComponent {
  @Input() sizeData;
  @Input() sizeLov;
}

@Component({ selector: 'mep-new-item', template: '' })
class MepNewItemTestDoubleComponent {
  @Input() newItemName;
}

@Component({ selector: 'mep-search-item', template: '' })
class MepSearchItemTestDoubleComponent {}

@Component({ selector: 'mep-drawing-select', template: '' })
class MepDrawingSelectTestDoubleComponent { }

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
    activeDrawingScale$: of(),
    selectedDrawing$: of(),
    allDrawings$: of()
  };

  takeoffFacadeStub = <any>{
    loaded$: of(false),
    allTakeoff$: of([]),
    auditTrail$: of([]),
    collapseTicksheetPanel(x: boolean) {},
    isTicksheetCollapsed$: of(false)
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
    autoAssignedSize$: of([]),
    unloadPricing() {},
    loadPickListParts() {},
    selectTakeoffPicklist() {},
    resetSelectedPicklist() {},
    loadedFlatSystems$: of([]),
    allFlatSystems$: of([]),
    takeoffItemPricing$: of([]),
    addCustomSize() {},
    selectItemSize(val, idx) {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, FormsModule, DevextremeTestDoublesModule],
      declarations: [
        TakeoffTicksheetComponent,
        MepNewItemTestDoubleComponent,
        MepSearchItemTestDoubleComponent,
        NgSelectTestDoubleComponent,
        MockComponent(DrawingSelectComponent),
        MepTakeoffInstructTestDoubleComponent,
        MepDrawingScaleTestDoubleComponent,
        MepJobItemTestDoubleComponent,
        MepNewSizeTestDoubleComponent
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

  // afterEach(() => {});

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

  describe('isStartTakeoffAllowed$', () => {
    it('should emit true when in fullscreen takeoff', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = <any>of({ isPhysicalDrawing: true });
      drawingsFacade.activeDrawingScale$ = of(undefined);

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.ngOnInit();

      const emissions = [];
      subject.isStartTakeoffAllowed$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([true]);
    });

    it('should emit true when in graphical takeoff and the selected drawing is physical one and a scale has been selected', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = <any>of({ isPhysicalDrawing: true });
      drawingsFacade.activeDrawingScale$ = <any>of({});

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.ngOnInit();

      const emissions = [];
      subject.isStartTakeoffAllowed$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([true]);
    });

    it('should emit false when in graphical takeoff and the selected drawing is physical one and a scale has NOT been selected', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = <any>of({ isPhysicalDrawing: true });
      drawingsFacade.activeDrawingScale$ = <any>of(undefined);

      const subject = TestBed.createComponent(TakeoffTicksheetComponent).componentInstance;
      subject.enableOST = true;
      subject.ngOnInit();

      const emissions = [];
      subject.isStartTakeoffAllowed$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });
  });
  
  describe('Takeoff instructions', () => {
    it('should display takeoff instructions once takeoff has been loaded and it has been determined there are no pre-existing takeoff items', async ()=> {

      const loaded$ = new BehaviorSubject(false);
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.loaded$ = loaded$;
      takeoffFacade.allTakeoff$ = of(<any>[]);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.activeDrawingScale$ = <any>of({});
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.detectChanges();
  
      await testFixture.whenStable();
  
      let takeoffInstructionsStub = testFixture.debugElement
      .queryAll(By.directive(MepTakeoffInstructTestDoubleComponent))
      .map(e => e.injector.get(MepTakeoffInstructTestDoubleComponent))[0];
  
      expect(takeoffInstructionsStub).toBeUndefined();
  
      loaded$.next(true);
      testFixture.detectChanges();
  
      takeoffInstructionsStub = testFixture.debugElement
      .queryAll(By.directive(MepTakeoffInstructTestDoubleComponent))
      .map(e => e.injector.get(MepTakeoffInstructTestDoubleComponent))[0];
  
      expect(takeoffInstructionsStub).toBeDefined();
  
    });
  
    it('should NOT display takeoff instructions when takeoff already exists.', async ()=> {
  
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      takeoffFacade.allTakeoff$ = of(<any>[{}]);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const takeoffInstructionsStub = testFixture.debugElement
      .queryAll(By.directive(MepTakeoffInstructTestDoubleComponent))
      .map(e => e.injector.get(MepTakeoffInstructTestDoubleComponent))[0];
  
      expect(takeoffInstructionsStub).toBeUndefined();
    });
  
    it('should NOT display takeoff instructions when a drawing scale has not been set.', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.activeDrawingScale$ = of(null);
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const takeoffInstructionsStub = testFixture.debugElement
      .queryAll(By.directive(MepTakeoffInstructTestDoubleComponent))
      .map(e => e.injector.get(MepTakeoffInstructTestDoubleComponent))[0];
  
      expect(takeoffInstructionsStub).toBeUndefined();
    });
  });
  
  describe('Scale instructions', () => {
    it('should display scale instructions for physical drawings that have no scale in graphical takeoff', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ isPhysicalDrawing: true});
      drawingsFacade.activeDrawingScale$ = of(undefined);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.enableOST = true;
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const scaleInstructions = testFixture.debugElement
      .queryAll(By.directive(MepDrawingScaleTestDoubleComponent))
      .map(e => e.injector.get(MepDrawingScaleTestDoubleComponent))[0];

      expect(scaleInstructions).toBeDefined();

    });

    it('should NOT display scale instructions for physical drawings that have no scale in fullscreen takeoff', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ isPhysicalDrawing: true});
      drawingsFacade.activeDrawingScale$ = of(undefined);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.enableOST = false;
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const scaleInstructions = testFixture.debugElement
      .queryAll(By.directive(MepDrawingScaleTestDoubleComponent))
      .map(e => e.injector.get(MepDrawingScaleTestDoubleComponent))[0];

      expect(scaleInstructions).toBeUndefined();

    });

    it('should NOT display scale instructions for virtual drawings.', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(false);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ isPhysicalDrawing: false});
      drawingsFacade.activeDrawingScale$ = of(undefined);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.enableOST = true;
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const scaleInstructions = testFixture.debugElement
      .queryAll(By.directive(MepDrawingScaleTestDoubleComponent))
      .map(e => e.injector.get(MepDrawingScaleTestDoubleComponent))[0];
  
      expect(scaleInstructions).toBeUndefined();
    });


    it('should execute item size chagned b', () => {

      class Stub {
        dummy(p1) {}
      };

      const mkc = new Stub();
      const mypy = spyOn(mkc, 'dummy');
      const pick = TestBed.get(PicklistsFacade);
      const spya = spyOn(pick, 'selectItemSize');
      const spy = spyOn(component.loadingEvent, 'emit');

      const event = { tag: false};
      const ekp = { data: {quantity: 0}, row: {rowIndex: {}}};
      component.itemSizeChanged(event, ekp, mkc.dummy);
      expect(spya).toHaveBeenCalled();
      expect(spy).toHaveBeenCalled();
    });


    it('should execute item size chagned', () => {

      class Stub {
        dummy(p1) {}
      };

      const mkc = new Stub();
      const mypy = spyOn(mkc, 'dummy');
      const pick = TestBed.get(PicklistsFacade);
      //const spy = spyOn(pick, 'selectItemSize');
      const spy = spyOn(component.loadingEvent, 'emit');

      const event = { tag: 'a'};
      const ekp = { data: {quantity: 0}};
      component.itemSizeChanged(event, ekp, mkc.dummy);
      expect(spy).toHaveBeenCalled();
    });



    it('should create new size', () => {
      const pick = TestBed.get(PicklistsFacade);
      const spy = spyOn(pick, 'addCustomSize');
      component.onCreateNewSize({}, true);
      expect(spy).toHaveBeenCalled();
    })

    it('should cancel search', () => {
      component.searchCancelItem( {});
      expect(component.searchVisible).toBe(false);
    })


    it('should search create new item', () => {
      component.searchCreateNewItem( {} );
      expect(component.searchVisible).toBe(false);
    });

    it('should emit on scale change', () => {
      const spy = spyOn(component.scaleChangedEvent, 'emit');
      component.onScaleChangedEvent( {});
      expect(spy).toHaveBeenCalled();
    })

    it('should emit on scale calibrate', () => {
      const spy = spyOn(component.calibrateScaleEvent, 'emit');
      component.onCalibrateScaleEvent( {});
      expect(spy).toHaveBeenCalled();
    });

    it('should emit on cancel calibrate', () => {
      const spy = spyOn(component.cancelCalibrateScaleEvent, 'emit');
      component.onCancelCalibrateScaleEvent();
      expect(spy).toHaveBeenCalled();
    })

    it('should emit on calibrate', () => {
      const spy = spyOn(component.calibrateKnownLengthChangedEvent, 'emit');
      component.onCalibrateKnownLengthChangedEvent({});
      expect(spy).toHaveBeenCalled();

    })

    it('should set editing to true', () => {
      component.rowClicked( { component: { editRow() {} }, rowType: {}  } );
      expect(component.isGridClicked).toBe(true);
    });



    it('should NOT display scale instructions when in graphical takeoff and the ticksheet panel is collapsed', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ isPhysicalDrawing: false});
      drawingsFacade.activeDrawingScale$ = of(undefined);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.enableOST = true;
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const scaleInstructions = testFixture.debugElement
      .queryAll(By.directive(MepDrawingScaleTestDoubleComponent))
      .map(e => e.injector.get(MepDrawingScaleTestDoubleComponent))[0];
  
      expect(scaleInstructions).toBeUndefined();
    });

    it('should enable the manage drawings option for the drawing selector when in fullscreen takeoff and no physical drawings exist', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([<any>{ isPhysicalDrawing: false}]);
      drawingsFacade.selectedDrawing$ = of();
      drawingsFacade.activeDrawingScale$ = of(undefined);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.enableOST = false;
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const drawingSelect = testFixture.debugElement
      .query(By.directive(DrawingSelectComponent)).injector.get(DrawingSelectComponent);
  
      expect(drawingSelect.manageDrawings).toBeTruthy();
    });

    it('should disable the manage drawings options for the drawing selector when in fullscreen takeoff and physical drawings exist', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([<any>{ isPhysicalDrawing: true}]);
      drawingsFacade.selectedDrawing$ = of();
      drawingsFacade.activeDrawingScale$ = of(undefined);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.enableOST = false;
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const drawingSelect = testFixture.debugElement.query(By.directive(DrawingSelectComponent)).injector.get(DrawingSelectComponent);
  
      expect(drawingSelect.manageDrawings).toBeFalsy();
    });

    it('should disable the manage drawings options for the drawing selector when in graphical takeoff', async ()=> {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.isTicksheetCollapsed$ = of(true);
      takeoffFacade.allTakeoff$ = of(<any>[]);
      
      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([<any>{ isPhysicalDrawing: false}]);
      drawingsFacade.selectedDrawing$ = of();
      drawingsFacade.activeDrawingScale$ = of(undefined);
      
      const testFixture = TestBed.createComponent(TakeoffTicksheetComponent);
      testFixture.componentInstance.enableOST = true;
      testFixture.detectChanges();
      await testFixture.whenStable();
  
      const drawingSelect = testFixture.debugElement.query(By.directive(DrawingSelectComponent)).injector.get(DrawingSelectComponent);
  
      expect(drawingSelect.manageDrawings).toBeFalsy();
    });

    
  });
});
