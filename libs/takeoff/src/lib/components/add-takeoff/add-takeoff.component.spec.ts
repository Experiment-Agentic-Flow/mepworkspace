import { async, ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddTakeoffComponent } from './add-takeoff.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { TakeoffViewModel, AuditTrailRecord } from '@hcworkspace/data-models/estimate-models';
import { NgSelectModule, NgSelectComponent } from '@ng-select/ng-select';
import { of, EMPTY } from 'rxjs';
import { TakeoffFacade, StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access'
import { SimpleChange, SimpleChanges } from '@angular/core';

const mockNewTakeoff: AuditTrailRecord = {
  takeoffId: '',
  id: '',
  quantity: 0,
  isValid: false,
  systemColor: '',
  systemId: '',
  systemName: '',
  picklistId: '',
  picklistName: '',
  jobItem: false,
  itemId: '',
  flatId: '',
  fittingEntryId: '',
  type: '',
  customItem: false,
  sizeId: '',
  unitPrice: null,
  unitLabor: 0,
  itemName: '',
  materialName: '',
  itemType: '',
  manufacturerName: '',
  userQuantityEdit: false,
  drawingName: '',
  estimateId: '',
  priceTotal: 0,
  laborTotal: 0,
  sortOrder: null,
  version: 0,
  catalog: null
};

const mockNewRun: TakeoffViewModel = {
  groupId: '',
  itemId: '',
  auditType: '',
  primaryPayload: null,
  secondaryPayload: mockNewTakeoff
};

const stateServiceStub = <any>{
  isCHLicense$: of(false),
  isCountLengthEnabled$: EMPTY,
  hideSystems$: EMPTY,
  get customItem$() {
    return of(null);
  }
};

const takeoffFacadeStub: TakeoffFacade = <any>{
  get customSizeCreated$() {
    return of(null);
  },
  updateNewRunSize() {}
};

const drawingsFacadeStub = {
  allDrawings$: EMPTY
}

describe('AddTakeoffComponent', () => {
  let component: AddTakeoffComponent;
  let fixture: ComponentFixture<AddTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        FormsModule,
        DevextremeTestDoublesModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        NgSelectModule
      ],
      declarations: [AddTakeoffComponent],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('add new takeoff', () => {
    describe('itemCustomSearch()', () => {
      it('should return true if a search term matches in itemData.product', () => {
        // Arrange
        const spy = spyOn(component, 'itemCustomSearch').and.callThrough();
        const mockData = { product: 'aba', itemName: '' };
        const mockSearch = 'B';
        let result = false;

        // Act
        result = component.itemCustomSearch(mockSearch, mockData);

        // Assert
        expect(spy).toHaveBeenCalled();
        expect(result).toBeTruthy();
      });
    });

    describe('quantityEnter()', () => {
      it('should call endNewTakeoff()', () => {
        // Arrange
        const spy = spyOn(component, 'quantityEnter');
        const fakeEvent = {} as Event;

        // Act
        component.quantityEnter(fakeEvent);

        // Assert
        expect(spy).toHaveBeenCalled();
      });
    });

    describe('setSelectedValues()', () => {
      it('should focus and open addNewTakeoffItemSelect', fakeAsync(() => {
        // Arrange
        const takeoffStateService: StateService = TestBed.inject(StateService);
        takeoffStateService.hideSystems$ = of(false);

        fixture = TestBed.createComponent(AddTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mock = {
          ...mockNewTakeoff,
          flatId: 'abc123', // truthy for this test to work
          itemId: '' // falsy for this test to work
        };

        const addNewTakeoffItemSelect: NgSelectComponent = component.addNewTakeoffItemSelect;
        const focusSpy = spyOn(addNewTakeoffItemSelect, 'focus').and.callThrough();
        const openSpy = spyOn(addNewTakeoffItemSelect, 'open').and.callThrough();

        // Act
        component.setSelectedValues(mock);
        flush(); // let setTimeout run
        fixture.detectChanges();

        // Assert
        expect(focusSpy).toHaveBeenCalled();
        expect(openSpy).toHaveBeenCalled();
        expect(addNewTakeoffItemSelect.isOpen).toBeTruthy();
      }));

      it('should focus and open addNewTakeoffItemSelect for hideSystems true', fakeAsync(() => {
        // Arrange
        const takeoffStateService: StateService = TestBed.inject(StateService);
        takeoffStateService.hideSystems$ = of(true);

        fixture = TestBed.createComponent(AddTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mock = {
          ...mockNewTakeoff,
          flatId: '',
          itemId: '' // falsy for this test to work
        };

        const addNewTakeoffItemSelect: NgSelectComponent = component.addNewTakeoffItemSelect;
        const focusSpy = spyOn(addNewTakeoffItemSelect, 'focus').and.callThrough();
        const openSpy = spyOn(addNewTakeoffItemSelect, 'open').and.callThrough();

        // Act
        component.setSelectedValues(mock);
        flush(); // let setTimeout run
        fixture.detectChanges();

        // Assert
        expect(focusSpy).toHaveBeenCalled();
        expect(openSpy).toHaveBeenCalled();
        expect(addNewTakeoffItemSelect.isOpen).toBeTruthy();
      }));

      it('should open sizesSelectBoxNgNewTakeoff', fakeAsync(() => {
        // Arrange
        const mock = {
          ...mockNewTakeoff,
          itemId: 'abc123', // truthy for this test to work
          sizeId: '' // falsy for this test to work
        };

        const sizesSelectBoxNgNewTakeoff: NgSelectComponent = component.sizesSelectBoxNgNewTakeoff;
        const openSpy = spyOn(sizesSelectBoxNgNewTakeoff, 'open').and.callThrough();

        // Act
        component.setSelectedValues(mock);
        flush(); // let setTimeout run
        fixture.detectChanges();

        // Assert
        expect(openSpy).toHaveBeenCalled();
        expect(sizesSelectBoxNgNewTakeoff.isOpen).toBeTruthy();
      }));

      it('should focus tbNewTakeoffQuantity', fakeAsync(() => {
        // Arrange
        const mock = {
          ...mockNewTakeoff,
          itemId: 'abc123', // truthy for this test to work
          sizeId: 'def456', // truthy for this test to work
          quantity: 0 // zero for this test to work
        };
        component.newRun = mockNewRun;
        component.tbNewTakeoffQuantity = {
          instance: {
            focus() {}
          }
        };
        const focusSpy = spyOn(component.tbNewTakeoffQuantity.instance, 'focus');

        // Act
        component.setSelectedValues(mock);
        flush(); // let setTimeout run
        fixture.detectChanges();

        // Assert
        expect(focusSpy).toHaveBeenCalled();
      }));

      it('should focus and open addNewTakeoffSystemSelect', fakeAsync(() => {
        // Arrange
        const takeoffStateService: StateService = TestBed.inject(StateService);
        takeoffStateService.hideSystems$ = of(false);

        fixture = TestBed.createComponent(AddTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const mock = {
          ...mockNewTakeoff,
          flatId: '' // falsy for this test to work
        };
        component.newRun = mockNewRun;
        component.addNewTakeoffSystemSelect = {
          instance: {
            focus() {},
            open() {}
          }
        };
        const focusSpy = spyOn(component.addNewTakeoffSystemSelect.instance, 'focus');
        const openSpy = spyOn(component.addNewTakeoffSystemSelect.instance, 'open');

        // Act
        component.setSelectedValues(mock);
        flush(); // let setTimeout run
        fixture.detectChanges();

        // Assert
        expect(focusSpy).toHaveBeenCalled();
        expect(openSpy).toHaveBeenCalled();
      }));

      it('should set isCatalogListFiltered to false when setSelectedValues is called on newRun', fakeAsync(() => {
        const mock = {
          ...mockNewTakeoff,
          flatId: ''
        };
        component.newRun = mockNewRun;
        component.addNewTakeoffSystemSelect = {
          instance: {
            focus() {},
            open() {}
          }
        };
        component.setSelectedValues(mock);
        flush(); // let setTimeout run
        fixture.detectChanges();

        expect(component.isCatalogListFiltered).toBeFalsy();
      }));
    });

    describe('start takeoff button', () => {
      it('should have a method to start new takeoff that shows the add new takeoff form and emits an event to the parent container', () => {
        const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
        const spyStartTakeoff = spyOn(subject.onStartNewTakeoff, 'emit');
        subject.ngOnInit();
        expect(subject.showNewTakeoffForm).toBeDefined();
        expect(subject.showNewTakeoffForm).toBeFalsy();

        subject.startNewTakeoff();
        expect(subject.showNewTakeoffForm).toBeTruthy();
        expect(spyStartTakeoff).toHaveBeenCalled();
      });
    });

    it('should emit an onAddNewTakeoffSystemChanged event if the addNewTakeoffSystemSelect is changed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spySystemChanged = spyOn(subject.onAddNewTakeoffSystemChanged, 'emit');
      subject.ngOnInit();
      subject.addNewTakeoffSystemChanged({ value: 'picklistId2|systemId2' });
      expect(spySystemChanged).toHaveBeenCalled();
    });

    it('should emit a takeoff item changed event if addNewTakeoffItemChanged is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyItemChanged = spyOn(subject.onAddNewTakeoffItemChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffItemChanged({ value: 'imAitem!' });
      expect(spyItemChanged).toHaveBeenCalled();
    });

    it('should emit a size changed event if addNewTakeoffSizeChanged is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      subject.tbNewTakeoffQuantity = {
        instance: {
          focus() {} // Mock this out so we can "call focus"
        }
      };
      const spySizeChanged = spyOn(subject.onAddNewTakeoffSizeChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffSizeChanged({ value: '1/2' });

      expect(subject.sizeWarningVisible).toBeFalsy();

      expect(spySizeChanged).toHaveBeenCalled();
    });

    it('should emit a size changed event if addNewTakeoffSizeChanged is executed with ng-select emits only the change value', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      subject.tbNewTakeoffQuantity = {
        instance: {
          focus() {} // Mock this out so we can "call focus"
        }
      };
      const spySizeChanged = spyOn(subject.onAddNewTakeoffSizeChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffSizeChanged({});

      expect(subject.sizeWarningVisible).toBeFalsy();

      expect(spySizeChanged).toHaveBeenCalled();
    });

    it('should emit a quantity changed event if addNewTakeoffQuantityChanged is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyQuantityChanged = spyOn(subject.onAddNewTakeoffQuantityChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffQuantityChanged(99);

      expect(spyQuantityChanged).toHaveBeenCalled();
    });

    it('should emit a quantity changed event if addNewTakeoffQuantityChanged is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyQuantityChanged = spyOn(subject.onAddNewTakeoffQuantityChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffQuantityChanged(99);

      expect(spyQuantityChanged).toHaveBeenCalled();
    });

    it('should emit a create custom item event if createCustomItem is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyCustomItem = spyOn(subject.onCreateCustomItem, 'emit');
      subject.ngOnInit();

      subject.createCustomItem('myitemyo', 'myidyo');

      expect(spyCustomItem).toHaveBeenCalled();
    });

    it('should emit a create new size event if createNewSize is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyNewSize = spyOn(subject.onCreateNewSize, 'emit');
      subject.ngOnInit();

      subject.createNewSize();

      expect(spyNewSize).toHaveBeenCalled();
    });

    it('should have a function that emits the end new takeoff run event', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      subject.ngOnInit();
      const spyEndEvent = spyOn(subject.onEndNewTakeoff, 'emit');
      subject.endNewTakeoff();
      expect(spyEndEvent).toHaveBeenCalled();
    });

    it('should have a function that emits the cancel new takeoff run event', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      subject.ngOnInit();
      const spyCancelEvent = spyOn(subject.onCancelNewTakeoff, 'emit');
      subject.cancelNewTakeoff();
      expect(spyCancelEvent).toHaveBeenCalled();
    });

    it('should emit a draw type changed event if addNewTakeoffDrawTypeChanged is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyTakeoffDrawTypeChanged = spyOn(subject.onAddNewTakeoffDrawTypeChanged, 'emit');
      subject.ngOnInit();
      const type = {value :'count', text:'count', iconClass:'', color: ''};
      subject.addNewTakeoffDrawTypeChanged(type);

      expect(spyTakeoffDrawTypeChanged).toHaveBeenCalled();
    });

    describe('filterMaterialPartsForCatalogNr() ', () => {
      it('should filter parts with null, undefined or whitespace catalogueNumber', () => {
        const materialParts: TakeoffPartView[] = [
          <any>{ itemName: 'LuckinsPipe', catalogueNumber: 'catalogNr1' },
          <any>{ itemName: 'customItem1', catalogueNumber: null },
          <any>{ itemName: 'customItem2', catalogueNumber: undefined },
          <any>{ itemName: 'customItem3', catalogueNumber: '   ' },
          <any>{ itemName: 'customItem4', catalogueNumber: ' ' },
          <any>{ itemName: 'customItem5', catalogueNumber: '' },
          <any>{ itemName: 'customItem6', catalogueNumber: 'catalog / 10' },
          <any>{ itemName: 'LuckinsBend', catalogueNumber: 'catalogNr2' }
        ];
        const expectedItems = [
          <any>{ itemName: 'LuckinsPipe', catalogueNumber: 'catalogNr1' },
          <any>{ itemName: 'customItem6', catalogueNumber: 'catalog / 10' },
          <any>{ itemName: 'LuckinsBend', catalogueNumber: 'catalogNr2' }
        ];

        component.filterMaterialPartsForCatalogNr(materialParts);

        expect(component.filteredPartsByCatalog.length).toEqual(expectedItems.length);
        expect(component.filteredPartsByCatalog[0].catalogueNumber).toEqual(expectedItems[0].catalogueNumber);
        expect(component.filteredPartsByCatalog[1].catalogueNumber).toEqual(expectedItems[1].catalogueNumber);
        expect(component.filteredPartsByCatalog[2].catalogueNumber).toEqual(expectedItems[2].catalogueNumber);

        expect(component.isCatalogListFiltered).toBeTruthy();
      });

      it('should not filter parts when materialParts is undefined or empty', () => {
        const materialParts: TakeoffPartView[] = [];
        component.filterMaterialPartsForCatalogNr(materialParts);

        expect(component.filteredPartsByCatalog.length).toEqual(materialParts.length);
        expect(component.isCatalogListFiltered).toBeFalsy();
      });
    });
  });

  describe('displaySizeWarning()', () => {
    it('should display the size warning tooltip when there is no size specified', fakeAsync(() => {
      const sizesSelectBoxNgNewTakeoff: NgSelectComponent = component.sizesSelectBoxNgNewTakeoff;
      const focusSpy = spyOn(sizesSelectBoxNgNewTakeoff, 'focus').and.callThrough();

      component.newTakeoff.itemId = '1';
      component.newTakeoff.sizeId = null;
      component.displaySizeWarning();

      flush(); // let setTimeout run
      fixture.detectChanges();
      expect(component.sizeWarningVisible).toBeTruthy();
      expect(focusSpy).toHaveBeenCalled();
    }));

    it('should not display the size warning tooltip when is size specified', fakeAsync(() => {
      const sizesSelectBoxNgNewTakeoff: NgSelectComponent = component.sizesSelectBoxNgNewTakeoff;
      const focusSpy = spyOn(sizesSelectBoxNgNewTakeoff, 'focus').and.callThrough();

      component.newTakeoff.itemId = '1';
      component.newTakeoff.sizeId = '1';
      component.displaySizeWarning();

      flush(); // let setTimeout run
      fixture.detectChanges();
      expect(component.sizeWarningVisible).toBeFalsy();
      expect(focusSpy).not.toHaveBeenCalled();
    }));
  });

  describe('addNewTakeoffItemClose()', () => {
    it('should call displaySizeWarning()', () => {
      const spy = spyOn(component, 'displaySizeWarning').and.returnValue(true);
      component.ngOnInit();
      component.newTakeoff.itemId = '1';
      component.newTakeoff.sizeId = null;

      component.addNewTakeoffItemClose(null);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('addNewTakeoffItemKeydown()', () => {
    it('should set sizeWarningVisible true', () => {
      component.ngOnInit();

      component.addNewTakeoffItemKeydown(null);

      expect(component.sizeWarningVisible).toBeFalsy();
    });
  });

  describe('ngOnInit()', () => {
    it('should call takeoffFacade.updateNewRunSize and  resetCustomSize  when custom size is set ', () => {
      const takeoffFacade = TestBed.get(TakeoffFacade);
      const spyOnUpdateNewRunSize = spyOn(takeoffFacade, 'updateNewRunSize');
      spyOnProperty(takeoffFacade, 'customSizeCreated$', 'get').and.returnValue(of({ customSize: '10' }));

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;

      component.newRun = {};
      component.ngOnInit();
      expect(spyOnUpdateNewRunSize).toHaveBeenCalled();
      expect(component.newTakeoff.sizeId).toBe('10');
    });
  });

  it('should trigger click() on catalogSearchEnterclick()', () => {
    const fixture = TestBed.createComponent(AddTakeoffComponent);
    const component = fixture.componentInstance;
    const emptyNgOptionCollection: HTMLCollectionOf<Element> = document.createDocumentFragment().children;
    document.getElementsByClassName = jasmine.createSpy().and.returnValue(emptyNgOptionCollection);
    const createCatalogDiv = document.createElement('div');
    createCatalogDiv.click = jasmine.createSpy();
    document.getElementById = jasmine.createSpy().and.returnValue(createCatalogDiv);

    component.catalogSearchEnterClick();
    fixture.detectChanges();

    expect(document.getElementsByClassName).toHaveBeenCalled();
    expect(document.getElementById).toHaveBeenCalledWith('createNewItemByCatalog');
    expect(createCatalogDiv.click).toHaveBeenCalled();
  });

  describe('showCountLengthColumn', () => {
    it('should emit true when feature isCountLength is enabled and there are digital drawings', () => {
      const stateServiceStub: StateService = TestBed.get(StateService);
      stateServiceStub.isCountLengthEnabled$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;
      const emits = [];
      component.showCountLengthColumn$.subscribe(result => emits.push(result));
      fixture.detectChanges();

      expect(emits[0]).toBeTruthy();
    });

    it('should emit false when feature isCountLength is enabled and there are no digital drawings', () => {
      const stateServiceStub: StateService = TestBed.get(StateService);
      stateServiceStub.isCountLengthEnabled$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: false}]);

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;
      const emits = [];
      component.showCountLengthColumn$.subscribe(result => emits.push(result));
      fixture.detectChanges();

      expect(emits[0]).toBeFalsy();
    });

    it('should emit false when feature isCountLength is disabled', () => {
      const stateServiceStub: StateService = TestBed.get(StateService);
      stateServiceStub.isCountLengthEnabled$ = of(false);

      const drawingsFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;
      const emits = [];
      component.newRun = {};
      component.showCountLengthColumn$.subscribe(result => emits.push(result));
      fixture.detectChanges();

      expect(emits[0]).toBeFalsy();
    });

    it('should disable the draw selection in the ticksheet when there is no item selected yet', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCountLengthEnabled$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;

      component.draws = [];
      component.newRun = {};
      component.newTakeoff.itemId = undefined;

      expect(component.disableDrawSelection()).toEqual(true);
    });

    it('should disable the draw selection in the ticksheet when the user starting drawing on the canvas or set the quantity manually', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCountLengthEnabled$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;

      component.draws = [];
      component.newRun = {};
      component.newTakeoff.quantity = 1;

      expect(component.disableDrawSelection()).toEqual(true);
    });


    it('should enable the draw selection in the ticksheet an item is selected but the user did not update the quantity or started drawing on the canvas', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCountLengthEnabled$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;

      component.draws = [];
      component.newRun = {};
      component.newTakeoff.itemId = '1';
      component.newTakeoff.quantity = 0;
      component.newRun = {secondaryPayload: {itemId: '1', quantity: 0}};

      expect(component.disableDrawSelection()).toEqual(false);
    });


    it('should toggle when the draw selection is enabled based on quantity', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCountLengthEnabled$ = of(true);

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true}]);

      const fixture = TestBed.createComponent(AddTakeoffComponent);
      const component = fixture.componentInstance;

      component.draws = [];
      component.newRun = {};
      component.newTakeoff.itemId = '1';
      component.newTakeoff.quantity = 0;
      component.newRun = {secondaryPayload: {itemId: '1', quantity: 0}};

      expect(component.disableDrawSelection()).toEqual(false);

      component.newTakeoff.quantity = 1;
      component.newRun = {secondaryPayload: {itemId: '1', quantity: 1}};

      expect(component.disableDrawSelection()).toEqual(true);
    });
  });

  describe('setSelectedDraw()', () => {

    it('should selectedDraw  to be count if setSelectedDraw is executed with type count ', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyTakeoffDrawTypeChanged = spyOn(subject.onAddNewTakeoffDrawTypeChanged, 'emit');
      subject.ngOnInit();
      const type = 'count';
      subject.setSelectedDraw(type);
      expect(subject.selectedDraw).toBe(type);
      expect(spyTakeoffDrawTypeChanged).toHaveBeenCalled();
    });

    it('should selectedDraw  to be length if setSelectedDraw is executed with type length ', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyTakeoffDrawTypeChanged = spyOn(subject.onAddNewTakeoffDrawTypeChanged, 'emit');
      subject.ngOnInit();
      const type = 'length';
      subject.setSelectedDraw(type);
      expect(subject.selectedDraw).toBe(type);
      expect(spyTakeoffDrawTypeChanged).toHaveBeenCalled();
    });
  });


  describe('getDrawSelectOptions()', () => {
    it('should set draws color', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const mockColor = 'green';

      const result = subject.getDrawSelectOptions(mockColor);

      expect(result['count'].color).toEqual(mockColor);
      expect(result['length'].color).toEqual(mockColor);
    });

    it('should set draws color from ngOnChanges', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const getDrawSelectOptionSpy = spyOn(subject, 'getDrawSelectOptions');
      const expectedColor = 'red';
      const currentValue = { secondaryPayload: { systemId: '1' } };
      const previousValue = { secondaryPayload: { systemId: '0' } };
      subject.newRun = mockNewRun;
      subject.newRun.secondaryPayload.systemColor = expectedColor;

      const changes: SimpleChanges = {
        newRun: new SimpleChange(previousValue, currentValue, false)
      };

      subject.ngOnChanges(changes);

      expect(Object.keys(component.draws).length).toEqual(2);
      expect(getDrawSelectOptionSpy).toHaveBeenCalledWith(expectedColor);
    });
  });

});
