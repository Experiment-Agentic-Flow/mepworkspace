import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsRowComponent } from './wbs-row';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { Item as ItemVM, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EventEmitter, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { Subject, of, throwError } from 'rxjs';
import { AssembliesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { WbsHierarchy, WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('WbsRowComponent', () => {
  const itemServiceStub = <any>{
    update(id, patch) {
      return of([]);
    },
  };

  const assembliesFacadeStub = <any>{
    updateAssembly(id: string) {
      return of([]);
    },
    get updatedAssembly$() {
      return of(undefined);
    },

    get updateAssemblyError$() {
      return of('');
    },
  };

  let comp: WbsRowComponent;
  let fixture: ComponentFixture<WbsRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsRowComponent],
      imports: [
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        { provide: CostLibraryItemService, useFactory: () => itemServiceStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    // JSDOM doesn't implement scrollTo on HTMLElement
    HTMLElement.prototype.scrollTo = jest.fn();
    fixture = TestBed.createComponent(WbsRowComponent);
    comp = fixture.componentInstance;

    //wbstypes three level hierarchy
    const wt0 = new WbsType();
    wt0.id = '1';
    wt0.code = 'csi';
    wt0.name = 'csi';
    wt0.wbsItems = [];
    // Defined in WbsType of estimates
    wt0['unassignedWbsItem'] = { id: '1', wbsType: wt0 };

    //comp.wbsType = wt0;

    const wt1 = new WbsType();
    wt1.id = '2';
    wt1.code = 'div';
    wt1.name = 'div';
    wt1.parentWbsType = wt0;
    //wt1.parentId = wt0.id;
    wt1.wbsItems = [];
    wt1['unassignedWbsItem'] = { id: '2', wbsType: wt1 };

    const wt2 = new WbsType();
    wt2.id = '3';
    wt2.code = 'maj';
    wt2.name = 'maj';
    wt2.parentWbsType = wt1;
    //wt2.parentId = wt1.id;
    wt2.wbsItems = [];
    wt2['unassignedWbsItem'] = { id: '2', wbsType: wt2 };

    const wt3 = new WbsType();
    wt3.id = '4';
    wt3.code = 'min';
    wt3.name = 'min';
    wt3.parentWbsType = wt2;
    //wt3.parentId = wt2.id;
    wt3.wbsItems = [];
    wt3['unassignedWbsItem'] = { id: '3', wbsType: wt3 };

    const wt4 = {
      id: '5',
      code: 'min',
      name: 'min',
      parent: wt3,
      parentId: wt3.id,
      wbsItems: [],
      unassignedWbsItem: wt2,
    };

    //wbshierarchy - redundant and circular, but client side requires it
    const wbsHierarchy = new WbsHierarchy();
    wbsHierarchy.id = wt0.id;
    wbsHierarchy.code = wt0.code;
    wbsHierarchy.name = wt0.name;
    wbsHierarchy.wbsTypes = [wt1, wt2, wt3];

    comp.wbsHierarchy = wbsHierarchy;

    wt0.wbsHierarchy = wbsHierarchy;
    wt0.wbsHierarchyId = wbsHierarchy.id;

    wt1.wbsHierarchy = wbsHierarchy;
    wt1.wbsHierarchyId = wbsHierarchy.id;

    wt2.wbsHierarchy = wbsHierarchy;
    wt2.wbsHierarchyId = wbsHierarchy.id;

    wt3.wbsHierarchy = wbsHierarchy;
    wt3.wbsHierarchyId = wbsHierarchy.id;

    //wbsItems 1st level
    //division 1
    const wbs1 = new WbsItem();
    wbs1.id = '1';
    wbs1.code = '1';
    wbs1.name = 'Div 1';
    wbs1.wbsType = wt1;
    //wbs1.workBreakDownTypeId = wt1.id;

    wt1.wbsItems.push(wbs1);

    //division 2
    const wbs2 = new WbsItem();
    wbs2.id = '2';
    wbs2.code = '2';
    wbs2.name = 'Div 2';
    wbs2.wbsType = wt1;
    //wbs2.workBreakDownTypeId = wt1.id;

    wt1.wbsItems.push(wbs2);

    //wbsItems 2nd level
    //major sections
    const wbs11 = new WbsItem();
    wbs11.id = '3';
    wbs11.code = '11';
    wbs11.name = 'Maj 11';
    wbs11.wbsType = wt2;
    //wbs11.workBreakDownTypeId = wt2.id;
    wbs11.parentWbsItem = wbs1;
    //wbs11.parentWorkBreakDownId = wbs1.id;

    wt2.wbsItems.push(wbs11);

    const wbs12 = new WbsItem();
    wbs12.id = '4';
    wbs12.code = '12';
    wbs12.name = 'Maj 12';
    wbs12.wbsType = wt2;
    //wbs12.workBreakDownTypeId = wt2.id;
    wbs12.parentWbsItem = wbs1;
    //wbs12.parentWorkBreakDownId = wbs1.id;

    wt2.wbsItems.push(wbs12);

    const wbs21 = new WbsItem();
    wbs21.id = '5';
    wbs21.code = '21';
    wbs21.name = 'Maj 21';
    wbs21.wbsType = wt2;
    //wbs21.workBreakDownTypeId = wt2.id;
    wbs21.parentWbsItem = wbs2;
    //wbs21.parentWorkBreakDownId = wbs2.id;

    wt2.wbsItems.push(wbs21);

    const wbs22 = new WbsItem();
    wbs22.id = '6';
    wbs22.code = '22';
    wbs22.name = 'Maj 22';
    wbs22.wbsType = wt2;
    //wbs22.workBreakDownTypeId = wt2.id;
    wbs22.parentWbsItem = wbs2;
    //wbs22.parentWorkBreakDownId = wbs2.id;

    wt2.wbsItems.push(wbs22);

    //wbsItems 3rd level
    //minor sections
    const wbs111 = new WbsItem();
    wbs111.id = '7';
    wbs111.code = '111';
    wbs111.name = 'Min 111';
    wbs111.wbsType = wt3;
    //wbs111.workBreakDownTypeId = wt3.id;
    wbs111.parentWbsItem = wbs11;
    //wbs111.parentWorkBreakDownId = wbs11.id;

    wt3.wbsItems.push(wbs111);

    const wbs112 = new WbsItem();
    wbs112.id = '8';
    wbs112.code = '112';
    wbs112.name = 'Min 112';
    wbs112.wbsType = wt3;
    //wbs112.workBreakDownTypeId = wt3.id;
    wbs112.parentWbsItem = wbs11;
    //wbs112.parentWorkBreakDownId = wbs11.id;

    wt3.wbsItems.push(wbs112);

    const wbs121 = new WbsItem();
    wbs121.id = '9';
    wbs121.code = '121';
    wbs121.name = 'Min 121';
    wbs121.wbsType = wt3;
    //wbs121.workBreakDownTypeId = wt3.id;
    wbs121.parentWbsItem = wbs12;
    //wbs121.parentWorkBreakDownId = wbs12.id;

    wt3.wbsItems.push(wbs121);

    const wbs122 = new WbsItem();
    wbs122.id = '10';
    wbs122.code = '122';
    wbs122.name = 'Min 122';
    wbs122.wbsType = wt3;
    //wbs122.workBreakDownTypeId = wt3.id;
    wbs122.parentWbsItem = wbs12;
    //wbs122.parentWorkBreakDownId = wbs12.id;

    wt3.wbsItems.push(wbs111);

    const wbs211 = new WbsItem();
    wbs211.id = '11';
    wbs211.code = '211';
    wbs211.name = 'Min 211';
    wbs211.wbsType = wt3;
    //wbs211.workBreakDownTypeId = wt3.id;
    wbs211.parentWbsItem = wbs21;
    //wbs211.parentWorkBreakDownId = wbs21.id;

    wt3.wbsItems.push(wbs211);

    const wbs212 = new WbsItem();
    wbs212.id = '12';
    wbs212.code = '212';
    wbs212.name = 'Min 212';
    wbs212.wbsType = wt3;
    //wbs212.workBreakDownTypeId = wt3.id;
    wbs212.parentWbsItem = wbs21;
    //wbs212.parentWorkBreakDownId = wbs21.id;

    wt3.wbsItems.push(wbs212);

    const wbs221 = new WbsItem();
    wbs221.id = '13';
    wbs221.code = '221';
    wbs221.name = 'Min 221';
    wbs221.wbsType = wt3;
    //wbs221.workBreakDownTypeId = wt3.id;
    wbs221.parentWbsItem = wbs22;
    //wbs221.parentWorkBreakDownId = wbs22.id;

    wt3.wbsItems.push(wbs221);

    const wbs222 = new WbsItem();
    wbs222.id = '14';
    wbs222.code = '222';
    wbs222.name = 'Min 222';
    wbs222.wbsType = wt3;
    //wbs222.workBreakDownTypeId = wt3.id;
    wbs222.parentWbsItem = wbs22;
    //wbs222.parentWorkBreakDownId = wbs22.id;

    wt3.wbsItems.push(wbs222);

    const item = new ItemVM();
    item.wbsItemsByCode = {};
    comp.item = item;
    //assign a minor section to our item
    comp.item.assignWbsItemByWbsTypeCode('min', wbs111);

    //this wbs row should not care about this
    const xxx = new WbsItem();
    xxx.id = '12345';
    xxx.code = 'blah';
    xxx.name = 'blah blah';
    comp.item.assignWbsItemByWbsTypeCode('xxx', xxx);

    const dummy = comp.wbsItems; //force creation of the internal (private) structures

    fixture.detectChanges();
    comp.ngOnChanges({ item: new SimpleChange(undefined, undefined, undefined) });
    comp.ngOnChanges({ item: new SimpleChange(undefined, true, undefined) });
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(comp).toBeTruthy();
    });
  });

  describe('initialization', () => {
    it('should set unassignText and show snackbar error when assembly update error occurs', () => {
      comp.collapseChildWbsLists = new Subject();
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '2');
      comp.ngOnInit();
      comp.collapseChildWbsLists.next(true);

      expect(comp.unassignText).toBeDefined();

      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');
      const spy = jest
        .spyOn(TestBed.inject(AssembliesFacade), 'updateAssemblyError$', 'get')
        .mockReturnValue(of(new Error('Error')));
      comp.ngOnInit();
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
      expect(snackbarSpy).toHaveBeenCalledWith(
        'wbs-row',
        SnackbarEntryMessageType.Error,
        expect.any(String),
        expect.anything(),
        expect.any(Function),
        undefined
      );
    });
  });

  describe('wbsItems', () => {
    it('should have default UI items when component is initialized', () => {
      const helper = new TestHelper(fixture.debugElement);
      fixture.detectChanges();
      // Must have these
      expect(helper.mustHaveIds([`wbs${comp.wbsItems[1].wbsType.id}`])).toEqual([]);
    });
  });

  describe('initDropDown', () => {
    it('should display choices in a dropdown and emit select event when opened', () => {
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.cantHaveIds([`droplist${comp.wbsItems[1].wbsType.id}`])).toEqual([]);
      const selectEmitterspy = jest.spyOn(comp.select, 'emit');
      comp.initDropDown(null, '5');
      expect(selectEmitterspy).toHaveBeenCalled();
      expect(comp.focusIsInList).toBe(true);

      comp.focusIsInList = false;
      const collapseEmitSpy = jest.spyOn(comp.collapseLists, 'emit');
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '2');
      fixture.detectChanges();
      expect(helper.mustHaveIds([`droplist${comp.wbsItems[0].wbsType.id}`])).toEqual([]);
      expect(comp.focusIsInList).toBe(true);
      expect(collapseEmitSpy).toHaveBeenCalledWith(1);

      comp.focusIsInList = false;
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '3');
      fixture.detectChanges();
      expect(helper.mustHaveIds([`droplist${comp.wbsItems[1].wbsType.id}`])).toEqual([]);
      expect(comp.focusIsInList).toBe(true);

      comp.focusIsInList = false;
      comp.isItemExplorer = true;
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '4');
      fixture.detectChanges();
      expect(helper.mustHaveIds([`droplist${comp.wbsItems[2].wbsType.id}`])).toEqual([]);
      expect(comp.focusIsInList).toBe(true);
    });
  });

  describe('selectWbs', () => {
    it('should update item wbs assignment and emit selectedWbs when a valid wbs is selected', () => {
      const elem = document.getElementById('wbs' + comp.wbsItems[1].wbsType.id) as HTMLInputElement;
      elem.id = 'tab2content';

      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '2');
      fixture.detectChanges();
      expect(elem.select).toBeTruthy();
      expect(comp.escKeyPressed).toBe(false);
      comp.unassignText = '(Unassigned)';
      comp.isItemExplorer = true;
      comp.selectWbs('3', '(Unassigned)');
      comp.isItemExplorer = false;
      comp.selectWbs('3', '(Unassigned)');

      const selectedWbsSpy = jest.spyOn(comp.selectedWbs, 'emit');
      comp.selectWbs('2', '2 Div 2');
      expect(selectedWbsSpy).toHaveBeenCalled();

      comp.collapseLists = undefined;

      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '3');
      fixture.detectChanges();
      comp.selectWbs('3', '22 Maj 22');

      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '4');
      const itemService = TestBed.inject(CostLibraryItemService);
      jest.spyOn(itemService, 'update').mockReturnValue(throwError(new HttpErrorResponse({ status: 401 })) as any);
      fixture.detectChanges();
      comp.selectWbs('4', '222 Min 222');
      let wbs = comp.item.getWbsItemByWbsTypeCode('min');
      expect(wbs && wbs.code === '222').toBe(false);

      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '4');
      comp.updateToService = false;
      comp.selectWbs('4', '222 Min 222');

      //check that it got assigned to the item
      wbs = comp.item.getWbsItemByWbsTypeCode('min');
      expect(wbs && wbs.code === '222').toBe(true);
    });

    it('else of should select a choice from the dropdown', () => {
      // COVERAGE_ONLY
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '4');
      comp.updateToService = false;
      comp.updateToAssemblyService = true;
      let data = new AssemblyDto();
      data.id = '123';
      const assemblyFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assemblyFacade, 'updatedAssembly$', 'get').mockReturnValue(of(data));
      comp.selectWbs('4', '222 Min 222');
      fixture.detectChanges();
    });

    it('should call updatedAssembly$ when updateToAssemblyService is true', () => {
      const assemblyFacade = TestBed.inject(AssembliesFacade);
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '4');
      comp.updateToService = false;
      comp.updateToAssemblyService = true;
      let data = new AssemblyDto();
      data.id = '123';
      const spy = jest.spyOn(assemblyFacade, 'updatedAssembly$', 'get').mockReturnValue(of(data));
      comp.selectWbs('4', '222 Min 222');
      expect(spy).toHaveBeenCalled();
    });

    // TODO: Revisit
    xit('should unassign a wbs', () => {
      const id = comp.wbsItems[2].wbsType.id; //minor wbstype = 4
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, id);
      fixture.detectChanges();
      comp.selectWbs(id, comp.unassignText);
      fixture.detectChanges();

      const wbsinput = document.getElementById(`wbs${id}`);
      expect(wbsinput).toBeTruthy();

      //check that it got unassigned from the item
      const wbs = comp.item.getWbsItemByWbsTypeCode('min');
      expect(wbs).toBeTruthy();
    });
  });

  describe('filterWbs', () => {
    it('should filter wbs on typing', () => {
      const helper = new TestHelper(fixture.debugElement);

      //dropdown divisions list
      const id = '2';
      comp.initDropDown(null, id);
      fixture.detectChanges();
      expect(helper.mustHaveIds([`droplist${id}`])).toEqual([]);

      //should have 3 items in the list: unassigned, Div 1, Div 2
      expect(helper.mustHaveIds([`droplistitem${id}_0`, `droplistitem${id}_1`, `droplistitem${id}_2`])).toEqual([]);

      //enter some text
      const wbsinput = document.getElementById(`wbs${id}`);
      expect(wbsinput).toBeTruthy();
      wbsinput.innerText = '1';

      //filter
      comp.filterWbs(id);
      fixture.detectChanges();
      comp.filterWbs('5');

      //should only have 2 items in the list: 'unassigned' and 'Div 1'
      expect(helper.mustHaveIds([`droplistitem${id}_0`, `droplistitem${id}_1`])).toEqual([]);
      expect(helper.cantHaveIds([`droplistitem${id}_2`])).toEqual([]);
    });
  });

  describe('onkeydown', () => {
    it('should move selection along the list when arrow keys are pressed', () => {
      const helper = new TestHelper(fixture.debugElement);
      comp.filterWbs('2');

      const wbsinput = document.getElementById(`wbs${comp.wbsItems[2].wbsType.id}`) as EventTarget;
      comp.onkeydown({ key: 'shift', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: 'tab', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: 'enter', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: 'down', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: 'up', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);

      fixture.detectChanges();
      comp.onkeydown({ key: 'ctrl', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: 'back', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);

      comp.filterWbs('2');

      comp.onkeydown({ key: 'up', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: 'up', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: 'down', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      comp.onkeydown({ key: '', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);

      fixture.detectChanges();
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, comp.wbsItems[2].wbsType.id);
      comp.onkeydown({ key: 'enter', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);
      fixture.detectChanges();
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, comp.wbsItems[2].wbsType.id);
      fixture.detectChanges();
      expect(helper.mustHaveIds([`droplist${comp.wbsItems[2].wbsType.id}`])).toEqual([]);

      const event = {
        key: KeyboardEventKey.Escape,
        target: document.getElementById(`wbs2`) as EventTarget,
        preventDefault: () => {},
      } as KeyboardEvent;
      comp.isItemExplorer = true;
      comp.escKeyPressed = true;
      comp.onkeydown(event);
      expect(comp.unassignText).toBeTruthy();
      expect(comp.droplists[1]).toEqual(null);
      expect(comp.isTypeSelected).toBeTruthy();

      const spy = jest.spyOn(comp, 'initDropDown');
      comp.onkeydown({
        key: KeyboardEventKey.Enter,
        target: document.getElementById(`wbs2`) as EventTarget,
      } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();

      const wt0 = new WbsType();
      wt0.id = '1';
      wt0.code = 'csi';
      wt0.name = 'csi';
      wt0.wbsItems = [];
      wt0['unassignedWbsItem'] = { id: '1', wbsType: wt0 };

      const wt1 = new WbsType();
      wt1.id = '2';
      wt1.code = 'div';
      wt1.name = 'div';
      wt1.parentWbsType = wt0;
      //wt1.parentId = wt0.id;
      wt1.wbsItems = [];
      wt1['unassignedWbsItem'] = { id: '2', wbsType: wt1 };

      const wt2 = new WbsType();
      wt2.id = '3';
      wt2.code = 'maj';
      wt2.name = 'maj';
      wt2.parentWbsType = wt1;
      //wt2.parentId = wt1.id;
      wt2.wbsItems = [];
      wt2['unassignedWbsItem'] = { id: '2', wbsType: wt2 };

      const wt3 = new WbsType();
      wt3.id = '4';
      wt3.code = 'min';
      wt3.name = 'min';
      wt3.parentWbsType = wt2;
      //wt3.parentId = wt2.id;
      wt3.wbsItems = [];
      wt3['unassignedWbsItem'] = { id: '3', wbsType: wt3 };

      const wbs1 = new WbsItem();
      wbs1.id = '1';
      wbs1.code = '';
      wbs1.name = 'Div 1';
      wbs1.wbsType = wt1;
      //wbs1.workBreakDownTypeId = wt1.id;

      wt1.wbsItems.push(wbs1);

      const wbs11 = new WbsItem();
      wbs11.id = '3';
      wbs11.code = '11';
      wbs11.name = 'Maj 11';
      wbs11.wbsType = wt2;
      //wbs11.workBreakDownTypeId = wt2.id;
      wbs11.parentWbsItem = wbs1;
      //wbs11.parentWorkBreakDownId = wbs1.id;

      const wbs111 = new WbsItem();
      wbs111.id = '7';
      wbs111.code = '111';
      wbs111.name = 'Min 111';
      wbs111.wbsType = wt3;
      //wbs111.workBreakDownTypeId = wt3.id;
      wbs111.parentWbsItem = wbs11;
      //wbs111.parentWorkBreakDownId = wbs11.id;

      wt3.wbsItems.push(wbs111);

      const item = new ItemVM();
      item.wbsItemsByCode = {};
      comp.item = item;
      //assign a minor section to our item
      comp.item.assignWbsItemByWbsTypeCode('min', wbs111);

      fixture.detectChanges();
      comp.ngOnChanges({ item: new SimpleChange(undefined, true, undefined) });

      comp.onkeydown(event);
      fixture.detectChanges();
      expect(comp.unassignText).toBeTruthy();
    });
  });

  describe('clickWbsCell', () => {
    it('should stop event propagation when mouse event is provided', () => {
      comp.clickWbsCell(null);

      const stopPropSpy = jest.fn();
      const event = { cancelBubble: false, stopPropagation: stopPropSpy } as unknown as MouseEvent;
      comp.clickWbsCell(event);
      expect(event.cancelBubble).toBe(true);
      expect(stopPropSpy).toHaveBeenCalled();
    });
  });

  describe('showSnackbar', () => {
    it('should show snackbar with correct message and source when called', () => {
      const snackbarService = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackbarService, 'show');
      comp.showSnackbar('Hi', null, null);
      expect(spy).toHaveBeenCalledWith('wbs-row', null, 'Hi', null, expect.any(Function), undefined);

      comp.showSnackbar('Hi', null, null, 'data');
      expect(spy).toHaveBeenCalledWith('wbs-row', null, 'Hi', null, expect.any(Function), 'data');
    });
  });

  describe('showSnackbarError', () => {
    it('should show snackbar error with correct message and source when called', () => {
      const snackbarService = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackbarService, 'show');
      comp.showSnackbarError('Hi', null);
      expect(spy).toHaveBeenCalledWith(
        'wbs-row',
        SnackbarEntryMessageType.Error,
        'Hi',
        null,
        expect.any(Function),
        undefined
      );

      const action = () => {
        return true;
      };
      comp.showSnackbarError('Hi', null, action, 'data');
      expect(spy).toHaveBeenCalledWith(
        'wbs-row',
        SnackbarEntryMessageType.Error,
        'Hi',
        null,
        expect.any(Function),
        'data'
      );
    });
  });

  describe('loseFocus', () => {
    it('should revert input text and emit collapseLists when focus is lost', () => {
      comp.collapseLists = undefined;
      comp.loseFocus({} as FocusEvent, '2');
      expect(comp.escKeyPressed).toBe(false);

      comp.collapseLists = new EventEmitter();
      fixture.detectChanges();
      const spy = jest.spyOn(comp.collapseLists, 'emit');
      const wbsinput = document.getElementById(`wbs2`) as EventTarget;
      comp.loseFocus({} as FocusEvent, '4');

      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '2');
      comp.onkeydown({ key: 'down', target: wbsinput, preventDefault: () => {} } as KeyboardEvent);

      comp.loseFocus({} as FocusEvent, '2');
      expect(spy).toHaveBeenCalledWith(1);
    });
  });

  describe('wbsHasCompletePath', () => {
    it('should return false when wbs item does not have a complete path to root', () => {
      const wt0 = new WbsType();
      wt0.id = '1';
      wt0.code = 'csi';
      wt0.name = 'csi';
      wt0.wbsItems = [];

      const wt1 = new WbsType();
      wt1.id = '2';
      wt1.code = 'div';
      wt1.name = 'div';
      wt1.parentWbsType = wt0;
      wt1.wbsItems = [];

      let wbs1 = new WbsItem();
      wbs1.id = '01';
      wbs1.code = '00Trump';
      wbs1.name = 'Agent Orange';
      wbs1.wbsType = new WbsType();
      wbs1.wbsType = wt1;

      expect(comp.wbsHasCompletePath(wbs1)).toBeFalsy();

      wbs1 = new WbsItem();
      wbs1.id = '01';
      wbs1.code = '00Trump';
      wbs1.name = 'Agent Orange';
      wbs1.wbsType = wt0;
      expect(comp.wbsHasCompletePath(wbs1)).toBeFalsy();
    });
  });

  describe('expandOrCollapse', () => {
    it('should collapse dropdown when already expanded and expand when collapsed', () => {
      comp.expandOrCollapse(undefined, '1');

      comp.expandOrCollapse({ stopPropagation: () => {} } as MouseEvent, '1');

      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '2');
      comp.expandOrCollapse({ stopPropagation: () => {} } as MouseEvent, '2');

      comp.collapseLists = undefined;
      const spy = jest.spyOn(comp, 'initDropDown');
      comp.initDropDown({ cancelBubble: false, stopPropagation: () => {} } as MouseEvent, '2');
      comp.expandOrCollapse({ stopPropagation: () => {} } as MouseEvent, '2');
      expect(spy).toHaveBeenCalled();
    });
  });

  afterAll(() => {
    comp.ngOnDestroy();
    TestBed.resetTestingModule();
  });
});
