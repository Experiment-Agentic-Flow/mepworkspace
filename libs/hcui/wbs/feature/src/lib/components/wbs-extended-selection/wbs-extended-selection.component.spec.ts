import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsSelectedTagsViewComponent } from '@hcworkspace/hcui/wbs/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDropDownBoxComponent, DxDropDownBoxModule, DxTemplateDirective } from 'devextreme-angular';
import { MockComponent, MockDirective } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { ManageExtendedWbsComponent } from '../../containers/manage-extended-wbs/manage-extended-wbs.component';
import { WbsSelectionGridColumnDefinition } from '../configuration/wbs-selection-grid-column-definition';
import { WbsExtendedSelectionComponent } from './wbs-extended-selection.component';

describe('WbsExtendedSelectionComponent', () => {
  let component: WbsExtendedSelectionComponent;
  let fixture: ComponentFixture<WbsExtendedSelectionComponent>;

  beforeEach(() => {
    const wbsFacadeStub = <any>{
      customerWbsNodes$: of([
        <WbsNodeExtended>{
          id: '9999',
          nodeName: 'node1',
          isSelected: true,
          treeName: 'WorkBreakdown2',
        },
      ]),
      get selectedNodesExtended$() {
        return of([]);
      },
      getTreeIdColors() {
        return of([
          <any>{
            treeId: '9999',
            color: 'red',
          },
        ]);
      },
      defaultNodeCopies$: of(),
      deletedWbsNodes$: of(),
      setSelectedNodesExtended() {},
    };

    const wbsStateService: WbsStateService = <any>{
      get estimateWbsTreeList$() {
        return of([
          <WorkBreakdownTree>{
            id: '9999',
            name: 'node1',
          },
        ]);
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), DxDropDownBoxModule],
      declarations: [
        MockComponent(WbsSelectedTagsViewComponent),
        MockDirective(DxTemplateDirective),
        MockComponent(ManageExtendedWbsComponent),
      ],
      providers: [
        WbsSelectionGridColumnDefinition,
        {
          provide: WbsFacade,
          useFactory: () => wbsFacadeStub,
        },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('onManageWbsClicked', () => {
    it('should close the dropdown', () => {
      spyOn(component.openDropDown, 'next');
      fixture.detectChanges();

      component.onManageWbsClicked();

      expect(component.openDropDown.next).toHaveBeenCalledWith(false);
    });
  });

  describe('set grid configuration on ngOnInit', () => {
    it('should set specific configuration to the grid', () => {
      fixture.detectChanges();
      const updateDataSourceSpy = spyOn(component, 'updateDataSource');
      component.dataSource = <any>{};

      component.ngOnInit();

      expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.showColumnHeaders).toEqual(false);
      expect(component.gridOptions.showColumnLines).toEqual(false);
      expect(component.gridOptions.showBorders).toEqual(false);
      expect(component.gridOptions.grouping.expandMode).toEqual('rowClick');
      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.editing.allowUpdating).toEqual(false);
      expect(component.gridOptions.selection.showRowSelector).toEqual(false);
      expect(component.gridOptions.filterRow).toBeDefined();
      expect(component.gridOptions.filterRow.visible).toEqual(true);
      expect(component.gridOptions.onRowClick).toBeDefined();
      expect(component.gridOptions.onRowPrepared).toBeDefined();
    });

    it('should set nodeName column when isSimpleMode is true', () => {
      fixture.detectChanges();

      component.isSimpleMode = true;

      component.ngOnInit();

      const definitions = TestBed.inject(WbsSelectionGridColumnDefinition);
      const expectedColumns = [definitions.nodeName];

      expect(component.gridOptions.columns.length).toEqual(1);
      expect(component.gridOptions.columns[0].dataField).toEqual(expectedColumns[0].dataField);
    });

    it('should set categoryName and nodeName columns when isSimpleMode is false', () => {
      fixture.detectChanges();

      component.isSimpleMode = false;

      component.ngOnInit();

      const definitions = TestBed.inject(WbsSelectionGridColumnDefinition);
      const expectedColumns = [definitions.nodeName, definitions.categoryName];

      expect(component.gridOptions.columns.length).toEqual(2);
      expect(component.gridOptions.columns[0].dataField).toEqual(expectedColumns[0].dataField);
      expect(component.gridOptions.columns[1].dataField).toEqual(expectedColumns[1].dataField);
    });
  });

  it('should close and open first time when try to open the dropdown', () => {
    component.dxDropdownBox = <any>{
      instance: {
        close() {},
        open() {},
      },
    };

    fixture.detectChanges();

    const dropdown = fixture.debugElement.query(By.directive(DxDropDownBoxComponent))
      .componentInstance as DxDropDownBoxComponent;
    const contentElement = {
      style: { padding: undefined },
      parentElement: {
        style: { padding: undefined },
      },
    };
    const closeSpy = spyOn(dropdown.instance, 'close').and.callThrough();
    const openSpy = spyOn(dropdown.instance, 'open').and.callThrough();
    const args = { component: <any>{ _$content: [{ style: {} }], content: () => contentElement, element: contentElement  as HTMLElement }, element: contentElement as HTMLElement};
    dropdown.onOpened.emit(args);
    
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(component.isRepaint).toEqual(true);
  });

  it('should not close and open second time when is repaint the dropdown', () => {
    component.dxDropdownBox = <any>{
      instance: {
        close() {},
        open() {},
      },
    };
    component.isRepaint = true;

    fixture.detectChanges();
    const dropdown = fixture.debugElement.query(By.directive(DxDropDownBoxComponent))
      .componentInstance as DxDropDownBoxComponent;
    const contentElement = {
      style: { padding: undefined },
      parentElement: {
        style: { padding: undefined },
      },
    };
    const closeSpy = spyOn(dropdown.instance, 'close').and.callThrough();
    const openSpy = spyOn(dropdown.instance, 'open').and.callThrough();
    const args = { component: <any>{ _$content: [{ style: {} }], content: () => contentElement, element: contentElement  as HTMLElement }, element: contentElement as HTMLElement};
    dropdown.onOpened.emit(args);
    
    expect(closeSpy).toHaveBeenCalledTimes(0);
    expect(openSpy).toHaveBeenCalledTimes(0);
  });

  it('should close the dropdown on "Add or Remove Tags" click', () => {
    spyOn(component.openDropDown, 'next');
    const onManageWbsClickedSpy = spyOn(component, 'onManageWbsClicked').and.callThrough();
    fixture.detectChanges();
    const selectedElement = fixture.debugElement.query(By.css('#manageWbsButton')).nativeElement;

    expect(selectedElement).toBeDefined();

    selectedElement.click();

    expect(onManageWbsClickedSpy).toHaveBeenCalledTimes(1);
    expect(component.openDropDown.next).toHaveBeenCalledWith(false);
  });

  it('onDropDownBoxOpened() should open the dropdown', () => {
    component.dxDropdownBox = <any>{
      instance: {
        close() {},
        open() {},
      },
    };

    const contentElement = {
      style: { padding: undefined },
      parentElement: {
        style: { padding: undefined },
      },
      parentNode: {
        style: { width: '100px', minWidth: undefined, maxWidth: undefined },
      },
    };
    const event = {
      component: {
        content: () => contentElement,
        getDataSource() {
          return {
            _items: [],
          };
        },
      },
    };
    spyOn(component.openDropDown, 'next');

    component.onDropDownBoxOpened(event);

    expect(component.openDropDown.next).toHaveBeenCalledWith(true);
  });

  [
    {
      isSimpleMode: false,
      expectedWidth: undefined,
      width: undefined,
    },
    {
      isSimpleMode: false,
      expectedWidth: '100px',
      width: '100px',
    },
    {
      isSimpleMode: true,
      expectedWidth: '300px',
      width: undefined,
    },
    {
      isSimpleMode: true,
      expectedWidth: '300px',
      width: '100px',
    },
  ].forEach((testCase) => {
    it('onDropDownBoxOpened() should set width based on the provided list of items mane', () => {
      component.dxDropdownBox = <any>{
        instance: {
          close() {},
          open() {},
        },
      };

      const contentElement = {
        style: { padding: undefined, width: testCase.width },
        parentElement: {
          style: { padding: undefined },
        },
        parentNode: {
          style: { width: testCase.width, minWidth: undefined, maxWidth: undefined },
        },
      };
      const event = {
        component: {
          content: () => contentElement,
        },
      };
      spyOn(component.openDropDown, 'next');
      component.isSimpleMode = testCase.isSimpleMode;

      component.onDropDownBoxOpened(event);

      expect(event.component.content().parentNode.style.width).toEqual(testCase.expectedWidth);
      expect(event.component.content().style.width).toEqual(testCase.expectedWidth);
    });
  });

  it('should display the dropdown wbsDropdownBox when some tags are present for any wbs categories', () => {
    fixture.detectChanges();

    const selectionElement = fixture.debugElement.query(By.css('#wbsSelectionExtended')).nativeElement;
    const addTagElement = fixture.debugElement.query(By.css('#manageWbsEmpty'));

    expect(addTagElement).toBeNull();
    expect(selectionElement).toBeDefined();
  });

  it('should not display the dropdown wbsDropdownBox when no tags for any wbs categories', () => {
    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of([]));
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of([]);
    spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of([]));

    fixture.detectChanges();

    component.items = undefined;
    const selectionElement = fixture.debugElement.query(By.css('#wbsSelectionExtended'));
    const addTagElement = fixture.debugElement.query(By.css('#manageWbsEmpty')).nativeElement;

    expect(addTagElement).toBeDefined();
    expect(selectionElement).toBeNull();
  });

  it('the placeholder for manage work breakdown button should be translated', () => {
    let expectedPlaceholder = 'en.workBreakdownStructure.workBreakdownSelection.manageWbsExtendedOption';

    fixture.detectChanges();

    const selectedElement = fixture.debugElement.query(By.css('#manageWbsButton')).nativeElement;
    const actualPlaceholder = selectedElement.innerText;

    // this is needed because when we take the div text from html, it will come with an extra space at the beginning of the text and with an extra space at the end of the text
    expectedPlaceholder = ' ' + expectedPlaceholder + ' ';

    expect(actualPlaceholder).toEqual(expectedPlaceholder);
  });

  it('the header name should be translated', () => {
    const expectedHeader = 'en.workBreakdownStructure.workBreakdownSelection.workBreakdownSection';

    fixture.detectChanges();

    const selectedElement = fixture.debugElement.query(By.css('.wbs-title')).nativeElement;
    const actualheader = selectedElement.innerText;

    expect(actualheader).toEqual(expectedHeader);
  });

  it('The add icon should be visible', () => {
    fixture.detectChanges();
    const selectedElement = fixture.debugElement.query(By.css('.ticons-add_circle_outline')).nativeElement;

    expect(selectedElement).toBeDefined();
  });

  describe('onRowClick', () => {
    it('should not do anything if event is null', () => {
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      mepGrid.gridOptions.onRowClick(null);

      expect(component.selectedNodesExtended).toEqual([]);
    });

    it('should select row and add the node to selectedNodesExtended array', () => {
      const treeId1 = '123';
      const treeId2 = '1234';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'Tree1';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const forestId = 'forest1';
      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: forestId,
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: forestId,
        },
      ];
      const treeIdColors = [
        {
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedWbsNode: WbsNodeExtended = {
        id: wbsNodes[0].id,
        nodeName: wbsNodes[0].nodeName,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      };
      const event = <any>{ data: { ...selectedWbsNode }, rowType: 'data' };

      fixture.detectChanges();

      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      const expectedSelectedNodeTree1 = { ...selectedWbsNode };
      expectedSelectedNodeTree1.isSelected = true;

      mepGrid.gridOptions.onRowClick(event);

      expect(component.selectedNodesExtended).toEqual([expectedSelectedNodeTree1]);
    });

    it('should add the new selected node and remove the node with the same tree id from the selectedNodesExtended array', () => {
      const treeId1 = '123';
      const colorTree1 = 'blue';
      const nameTree1 = 'Tree1';
      const treeId2 = '1234';
      const colorTree2 = 'red';
      const nameTree2 = 'Tree2';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: nameTree2, color: colorTree2 },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const forestId = 'forest1';
      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: forestId,
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: forestId,
        },
      ];
      const treeIdColors = [
        {
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedWbsNode: WbsNodeExtended = {
        id: wbsNodes[0].id,
        nodeName: wbsNodes[0].nodeName,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      };
      const event = <any>{ data: { ...selectedWbsNode }, rowType: 'data' };

      fixture.detectChanges();

      const selectedNodesExtended = [
        <any>{
          id: '1221',
          nodeName: 'nodeS',
          treeId: treeId1,
          isSelected: true,
        },
        {
          id: '1231',
          nodeName: 'nodeA',
          treeId: treeId2,
          forestId: forestId,
          treeName: nameTree2,
          color: colorTree2,
          isSelected: true,
        },
      ];
      component.selectedNodesExtended = selectedNodesExtended;
      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      const expectedSelectedNodeTree1 = { ...selectedWbsNode };
      expectedSelectedNodeTree1.isSelected = true;
      const expectedSelectedNodeTree2 = { ...selectedNodesExtended[1] };
      expectedSelectedNodeTree2.isSelected = true;

      mepGrid.gridOptions.onRowClick(event);

      expect(component.selectedNodesExtended).toEqual([expectedSelectedNodeTree1, expectedSelectedNodeTree2]);
    });

    it('should keep the same node selected and close the dropdown', () => {
      const treeId1 = '123';
      const treeId2 = '1234';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'Tree1';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const forestId = 'forest1';
      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: forestId,
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: forestId,
        },
      ];
      const treeIdColors = [
        <any>{
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedWbsNode: WbsNodeExtended = {
        id: wbsNodes[0].id,
        nodeName: wbsNodes[0].nodeName,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: true,
      };
      const event = <any>{ data: selectedWbsNode, rowType: 'data' };
      spyOn(component.openDropDown, 'next');

      fixture.detectChanges();
      component.selectedNodesExtended = [selectedWbsNode];

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      mepGrid.gridOptions.onRowClick(event);

      expect(component.selectedNodesExtended).toEqual([selectedWbsNode]);
      expect(component.openDropDown.next).toHaveBeenCalledWith(false);
    });

    it('should sort alphabetically by tree name the selectedNodesExtended list, set isDropDownOpened to false and map the row keys to selectedNodesKeys array', () => {
      const treeId1 = '123';
      const colorTree1 = 'blue';
      const nameTree1 = 'Area';
      const treeId2 = '1234';
      const colorTree2 = 'red';
      const nameTree2 = 'System';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: nameTree2, color: colorTree2 },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(nameTree1).and.returnValue(nameTree2);

      const forestId = 'forest1';
      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: forestId,
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: forestId,
        },
      ];
      const treeIdColors = [
        <any>{
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedWbsNode: WbsNodeExtended = {
        id: wbsNodes[0].id,
        nodeName: wbsNodes[0].nodeName,
        treeId: treeId2,
        forestId: forestId,
        treeName: nameTree2,
        color: colorTree2,
        isSelected: false,
      };
      const event = <any>{ data: { ...selectedWbsNode }, rowType: 'data' };
      spyOn(component.openDropDown, 'next');

      fixture.detectChanges();

      const selectedNodesExtended = [
        {
          id: '1231',
          nodeName: 'nodeA',
          treeId: treeId1,
          forestId: forestId,
          treeName: nameTree1,
          color: colorTree1,
          isSelected: true,
        },
      ];
      component.selectedNodesExtended = selectedNodesExtended;

      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      const expectedSelectedNodeTree1 = { ...selectedNodesExtended[0] };
      expectedSelectedNodeTree1.isSelected = true;
      const expectedSelectedNodeTree2 = { ...selectedWbsNode };
      expectedSelectedNodeTree2.isSelected = true;

      mepGrid.gridOptions.onRowClick(event);

      expect(component.selectedNodesExtended).toEqual([expectedSelectedNodeTree1, expectedSelectedNodeTree2]);
      expect(component.selectedNodesKeys).toEqual([expectedSelectedNodeTree1.id, expectedSelectedNodeTree2.id]);
      expect(component.openDropDown.next).toHaveBeenCalledWith(false);
    });

    it('should add wbs control name with tree name and value with the selected node on formGroup when the wbs control is not defined and isSimpleMode is false', () => {
      const treeId1 = '123';
      const treeId2 = '1234';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'WorkBreakdown2';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const forestId = 'forest1';
      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: forestId,
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: forestId,
        },
      ];
      const treeIdColors = [
        <any>{
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedWbsNode: WbsNodeExtended = {
        id: wbsNodes[0].id,
        nodeName: wbsNodes[0].nodeName,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      };
      const event = <any>{ data: { ...selectedWbsNode }, rowType: 'data' };

      fixture.detectChanges();

      component.isSimpleMode = false;
      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      const expectedSelectedNodeTree1 = { ...selectedWbsNode };
      expectedSelectedNodeTree1.isSelected = true;

      mepGrid.gridOptions.onRowClick(event);

      const expectedControls = {
        WorkBreakdown2: expectedSelectedNodeTree1,
      };

      expect(component.form.controls['workBreakdowns'].value).toEqual(expectedControls);
    });

    it('should set wbs control value with the selected node on formGroup when the wbs control is defined and isSimpleMode is false', () => {
      const treeId1 = '123';
      const treeId2 = '1234';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'WorkBreakdown3';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const forestId = 'forest1';
      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: forestId,
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: forestId,
        },
      ];
      const treeIdColors = [
        <any>{
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedWbsNode: WbsNodeExtended = {
        id: wbsNodes[0].id,
        nodeName: wbsNodes[0].nodeName,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      };
      const event = <any>{ data: { ...selectedWbsNode }, rowType: 'data' };

      fixture.detectChanges();

      component.isSimpleMode = false;
      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({
          WorkBreakdown3: <any>{},
        }),
      });

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      const expectedSelectedNodeTree1 = { ...selectedWbsNode };
      expectedSelectedNodeTree1.isSelected = true;

      mepGrid.gridOptions.onRowClick(event);

      const expectedControls = {
        WorkBreakdown3: expectedSelectedNodeTree1,
      };

      expect(component.form.controls['workBreakdowns'].value).toEqual(expectedControls);
    });

    it('should not set wbs control when isSimpleMode is true', () => {
      const treeId1 = '123';
      const treeId2 = '1234';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'WorkBreakdown3';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const forestId = 'forest1';
      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: forestId,
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: forestId,
        },
      ];
      const treeIdColors = [
        {
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedWbsNode: WbsNodeExtended = {
        id: wbsNodes[0].id,
        nodeName: wbsNodes[0].nodeName,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      };
      const event = <any>{ data: { ...selectedWbsNode }, rowType: 'data' };

      fixture.detectChanges();

      component.isSimpleMode = true;

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      mepGrid.gridOptions.onRowClick(event);

      expect(component.form).toEqual(null);
    });
  });

  [
    {
      wbsNodes: [
        {
          id: 'id',
          nodeName: 'node1',
          treeId: 'treeId1',
          forestId: 'forestId',
          treeName: 'Tree1',
          color: 'blue',
          isSelected: true,
        },
        {
          id: 'id2',
          nodeName: 'node2',
          treeId: 'treeId2',
          forestId: 'forestId',
          treeName: 'Tree2',
          color: 'red',
          isSelected: false,
        },
      ],
      selectedItems: [
        {
          id: 'id',
          nodeName: 'node1',
          treeId: 'treeId1',
          forestId: 'forestId',
        },
      ],
      isSimpleMode: false,
      expectedNodes: [
        {
          id: 'id',
          nodeName: 'node1',
          treeId: 'treeId1',
          forestId: 'forestId',
          treeName: 'Tree1',
          color: 'blue',
          isSelected: true,
        },
        {
          id: 'id2',
          nodeName: 'node2',
          treeId: 'treeId2',
          forestId: 'forestId',
          treeName: undefined,
          color: undefined,
          isSelected: false,
        },
      ],
    },
    {
      wbsNodes: [
        {
          id: 'id',
          nodeName: 'node1',
          treeId: 'treeId1',
          forestId: 'forestId',
          treeName: 'Tree1',
          color: 'blue',
          isSelected: false,
        },
      ],
      selectedItems: undefined,
      isSimpleMode: false,
      expectedNodes: [
        {
          id: 'id',
          nodeName: 'node1',
          treeId: 'treeId1',
          forestId: 'forestId',
          treeName: 'Tree1',
          color: 'blue',
          isSelected: false,
        },
      ],
    },
  ].forEach((testCase) => {
    it('updateDataSource should set activeWbsNodesExtended with the provided list of items', () => {
      fixture.detectChanges();
      component.items = testCase.wbsNodes;
      component.selectedItems = testCase.selectedItems;
      component.isSimpleMode = testCase.isSimpleMode;

      const wbsTree: WorkBreakdownTree = { id: 'treeId1', name: 'Tree1', color: 'blue' };

      const wbsTrees: WorkBreakdownTree[] = [wbsTree];
      const treeIdColors = [
        {
          treeId: 'treeId1',
          color: 'blue',
        },
        {
          treeId: 'treeId2',
          color: 'red',
        },
      ];
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));
      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({
          WorkBreakdown3: <any>{},
        }),
      });
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.dataSource).not.toBeNull();
      expect(component.activeWbsNodesExtended).toEqual(testCase.expectedNodes);
    });
  });

  describe('onValueChanged', () => {
    it('itemSelected should emit if isSimpleMode is true', () => {
      fixture.detectChanges();

      component.isSimpleMode = true;

      spyOn(component.itemSelected, 'emit');

      component.onValueChanged({});

      expect(component.itemSelected.emit).toHaveBeenCalledTimes(1);
    });

    it('itemSelected should not emit if isSimpleMode is false', () => {
      fixture.detectChanges();

      component.isSimpleMode = false;

      spyOn(component.itemSelected, 'emit');

      component.onValueChanged({});

      expect(component.itemSelected.emit).toHaveBeenCalledTimes(0);
    });

    it('should NOT call setSelectedNodesExtended() if isSimpleMode is true?', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const setSelectedNodesExtendedSpy = spyOn(wbsFacade, 'setSelectedNodesExtended');
      component.isSimpleMode = false;

      component.onValueChanged({});

      expect(setSelectedNodesExtendedSpy).toHaveBeenCalled();
    });

    it('should call setSelectedNodesExtended() if isSimpleMode is false', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const setSelectedNodesExtendedSpy = spyOn(wbsFacade, 'setSelectedNodesExtended');
      component.isSimpleMode = true;

      component.onValueChanged({});

      expect(setSelectedNodesExtendedSpy).toHaveBeenCalledTimes(0);
    });
  });

  describe('WbsSelectedTagsViewComponent', () => {
    it('should not be loaded if simpleMode is true', () => {
      component.isSimpleMode = true;
      fixture.detectChanges();

      const selectedTagsViewDebugElement = fixture.debugElement.query(By.directive(WbsSelectedTagsViewComponent));
      expect(selectedTagsViewDebugElement).toBeNull();
    });

    it('should not be loaded if selectedNodesExtended list is empty', () => {
      component.selectedNodesExtended = [];
      fixture.detectChanges();

      const selectedTagsViewDebugElement = fixture.debugElement.query(By.directive(WbsSelectedTagsViewComponent));
      expect(selectedTagsViewDebugElement).toBeNull();
    });

    it('should be loaded if simpleMode is false and selectedNodesExtended list is populated', () => {
      const treeId1 = 'treeId1';
      const treeId2 = 'treeId2';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'Tree1';
      const nameTree2 = 'Tree2';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: nameTree2, color: colorTree2 },
      ];

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const wbsNodes: WbsNode[] = [
        {
          id: '1',
          nodeName: 'node1',
          treeId: treeId1,
          forestId: 'forestId',
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: 'forestId',
        },
      ];
      const treeIdColors = [
        {
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      const selectedNodes: WbsNodeExtended[] = [
        {
          id: '1',
          nodeName: 'node1',
          isSelected: true,
          treeId: treeId1,
          treeName: nameTree1,
          forestId: 'forestId',
          color: colorTree1,
        },
        {
          id: '2',
          nodeName: 'node2',
          isSelected: true,
          treeId: treeId2,
          treeName: nameTree2,
          forestId: 'forestId',
          color: colorTree2,
        },
      ];

      component.selectedItems = wbsNodes;

      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });

      fixture.detectChanges();

      const selectedTagsViewDebugElement = fixture.debugElement.query(By.directive(WbsSelectedTagsViewComponent));
      expect(selectedTagsViewDebugElement).toBeDefined();

      const selectedTagsComponent = selectedTagsViewDebugElement.injector.get(WbsSelectedTagsViewComponent);
      expect(selectedTagsComponent.items).toEqual(selectedNodes);
    });

    it('(itemRemoved) event should call onSelectedNodeRemoval(event$) and update the selectedNodesExtended list', () => {
      const treeId1 = 'treeId1';
      const treeId2 = 'treeId2';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'Tree1';
      const node1Id = '9999';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const wbsNodes: WbsNode[] = [
        {
          id: node1Id,
          nodeName: 'node1',
          treeId: treeId1,
          forestId: 'forestId',
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: 'forestId',
        },
      ];
      const treeIdColors = [
        {
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      component.selectedItems = wbsNodes;
      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });
      fixture.detectChanges();
      const itemsLength = wbsNodes.length;
      expect(component.selectedNodesExtended.length).toEqual(itemsLength);

      const removedNodeEvent = <WbsNodeExtended>{
        isSelected: true,
        id: node1Id,
      };

      const selectedTagsViewComponent = fixture.debugElement
        .query(By.directive(WbsSelectedTagsViewComponent))
        .injector.get(WbsSelectedTagsViewComponent);

      selectedTagsViewComponent.itemRemoved.emit(removedNodeEvent.id);
      fixture.detectChanges();

      expect(component.selectedNodesExtended.length).toEqual(itemsLength - 1);
      const selectedKeys = component.selectedNodesExtended.map((item) => item.id);
      expect(component.dxDropdownBox.value).toEqual(selectedKeys);
    });
  });

  describe('onSelectedNodeRemoval() event', () => {
    it('should remove the selected node and update the dropdownBox value with the node keys', () => {
      const node1Id = '9999';
      const treeId1 = 'treeId1';
      const treeId2 = 'treeId2';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'Tree1';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const wbsNodes: WbsNode[] = [
        {
          id: node1Id,
          nodeName: 'node1',
          treeId: treeId1,
          forestId: 'forestId',
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: 'forestId',
        },
      ];
      const treeIdColors = [
        {
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      component.selectedItems = wbsNodes;

      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });
      fixture.detectChanges();
      const itemsLength = wbsNodes.length;
      expect(component.selectedNodesExtended.length).toEqual(itemsLength);

      const removedNode = <WbsNodeExtended>{
        isSelected: true,
        id: node1Id,
      };

      component.onSelectedNodeRemoval(removedNode.id);

      expect(component.selectedNodesExtended.length).toEqual(itemsLength - 1);
      const selectedKeys = component.selectedNodesExtended.map((item) => item.id);
      expect(component.dxDropdownBox.value).toEqual(selectedKeys);
    });

    it('should not change the selectedNodesExtended list when the removedNode is not found in the selectedNodes list', () => {
      const node1Id = '9999';
      const treeId1 = 'treeId1';
      const treeId2 = 'treeId2';
      const colorTree1 = 'blue';
      const colorTree2 = 'red';
      const nameTree1 = 'Tree1';
      const wbsTrees: WorkBreakdownTree[] = [
        { id: treeId1, name: nameTree1, color: colorTree1 },
        { id: treeId2, name: 'Tree2', color: colorTree2 },
      ];

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

      const wbsNodes: WbsNode[] = [
        {
          id: node1Id,
          nodeName: 'node1',
          treeId: treeId1,
          forestId: 'forestId',
        },
        {
          id: '2',
          nodeName: 'node2',
          treeId: treeId2,
          forestId: 'forestId',
        },
      ];
      const treeIdColors = [
        {
          treeId: treeId1,
          color: colorTree1,
        },
        {
          treeId: treeId2,
          color: colorTree2,
        },
      ];

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.customerWbsNodes$ = of(wbsNodes);
      spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

      component.selectedItems = wbsNodes;

      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({}),
      });
      fixture.detectChanges();
      const itemsLength = wbsNodes.length;
      expect(component.selectedNodesExtended.length).toEqual(itemsLength);

      const removedNode = <WbsNodeExtended>{
        isSelected: true,
        id: 'differentNodeID',
      };

      component.onSelectedNodeRemoval(removedNode.id);

      //selectedNodes list is the same, no node removed
      expect(component.selectedNodesExtended.length).toEqual(itemsLength);
    });

    it('should remove the wbs form control for the corresponding node that was removed if the control is defined', () => {
      const selectedNodes: WbsNodeExtended[] = [
        <WbsNodeExtended>{
          id: '9999',
          nodeName: 'node1',
          isSelected: true,
          treeName: 'WorkBreakdown2',
        },
        <WbsNodeExtended>{
          id: '2',
          nodeName: 'node2',
          isSelected: true,
          treeName: 'WorkBreakdown3',
        },
      ];
      fixture.detectChanges();

      component.selectedNodesExtended = [...selectedNodes];
      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({
          WorkBreakdown2: selectedNodes[0],
          WorkBreakdown3: selectedNodes[1],
        }),
      });

      const removedNode = selectedNodes[0];

      component.onSelectedNodeRemoval(removedNode.id);

      const expectedControls = {
        WorkBreakdown3: selectedNodes[1],
      };

      expect(component.form.controls['workBreakdowns'].value).toEqual(expectedControls);
    });

    it('should not change the wbs form when a node is removed but the form control is not defined', () => {
      const selectedNodes: WbsNodeExtended[] = [
        <WbsNodeExtended>{
          id: '9999',
          nodeName: 'node1',
          isSelected: true,
          treeName: 'WorkBreakdown2',
        },
        <WbsNodeExtended>{
          id: '2',
          nodeName: 'node2',
          isSelected: true,
          treeName: 'WorkBreakdown3',
        },
      ];

      fixture.detectChanges();

      component.selectedNodesExtended = [...selectedNodes];
      component.form = new FormBuilder().group({
        workBreakdowns: new FormBuilder().group({
          WorkBreakdown2: selectedNodes[0],
        }),
      });

      const removedNode = selectedNodes[1];

      component.onSelectedNodeRemoval(removedNode.id);

      const expectedControls = {
        WorkBreakdown2: selectedNodes[0],
      };

      expect(component.form.controls['workBreakdowns'].value).toEqual(expectedControls);
    });
  });

  it('should set activeWbsNodesExtended and isSelected on true for the selectedNodesExtended if the selectedItems input is not defined ', () => {
    const treeId1 = '123';
    const treeId2 = '1234';
    const colorTree1 = 'blue';
    const colorTree2 = 'red';
    const nameTree1 = 'Tree1';
    const nameTree2 = 'Tree2';
    const wbsNodes = [
      {
        id: 'id',
        nodeName: 'node1',
        treeId: treeId1,
        forestId: 'forestId',
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      },
      {
        id: 'id2',
        nodeName: 'node2',
        treeId: treeId2,
        forestId: 'forestId',
        treeName: undefined,
        color: undefined,
        isSelected: false,
      },
    ];

    const usedWorkBreakdowns = [
      {
        id: 'id2',
        nodeName: 'node2',
        treeId: treeId2,
        forestId: 'forestId',
        treeName: nameTree2,
        color: colorTree2,
        isSelected: false,
      },
    ];
    const expectedNodes = [
      {
        id: 'id',
        nodeName: 'node1',
        treeId: treeId1,
        forestId: 'forestId',
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      },
      {
        id: 'id2',
        nodeName: 'node2',
        treeId: treeId2,
        forestId: 'forestId',
        treeName: nameTree2,
        color: colorTree2,
        isSelected: true,
      },
    ];

    fixture.detectChanges();

    component.items = wbsNodes;
    component.selectedItems = null;
    component.isSimpleMode = false;

    const wbsTrees: WorkBreakdownTree[] = [
      { id: treeId1, name: nameTree1, color: colorTree1 },
      { id: treeId2, name: nameTree2, color: colorTree2 },
    ];
    const treeIdColors = [
      {
        treeId: treeId1,
        color: colorTree1,
      },
      {
        treeId: treeId2,
        color: colorTree2,
      },
    ];

    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOnProperty(wbsFacade, 'selectedNodesExtended$').and.returnValue(of(usedWorkBreakdowns));
    spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));
    component.form = new FormBuilder().group({
      workBreakdowns: new FormBuilder().group({
        WorkBreakdown3: <any>{},
      }),
    });

    component.ngOnInit();
    fixture.detectChanges();

    expect(component.dataSource).not.toBeNull();
    expect(component.activeWbsNodesExtended).toEqual(expectedNodes);
  });

  it('should display the manageWbsEmpty if isSimpleMode is false and there are no active nodes', () => {
    const wbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of([]);

    const fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    const component = fixture.componentInstance;
    component.isSimpleMode = false;
    fixture.detectChanges();

    const manageWbsEmpty = fixture.debugElement.query(By.css('#manageWbsEmpty')).nativeElement;
    expect(manageWbsEmpty.innerText).toEqual('en.workBreakdownStructure.workBreakdownSelection.addTag');
  });

  it('should display the manageWbsEmpty if isSimpleMode is false and there are active nodes', () => {
    const fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    const component = fixture.componentInstance;
    component.isSimpleMode = false;
    fixture.detectChanges();

    const manageWbsEmpty = fixture.debugElement.query(By.css('#manageWbsEmpty'));
    expect(manageWbsEmpty).toBeNull();
  });

  describe('onRowPrepared', () => {
    it('should not do anything if event is null', () => {
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowPrepared = (event) => component.onRowPrepared(event);

      mepGrid.gridOptions.onRowPrepared(null);

      expect(component.selectedNodesExtended).toEqual([]);
    });

    it('should not do anything if isSimpleMode is true', () => {
      component.isSimpleMode = true;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowPrepared = (event) => component.onRowPrepared(event);

      const event = <any>{};

      mepGrid.gridOptions.onRowPrepared(event);

      expect(component.selectedNodesExtended).toEqual([]);
    });

    it('should set the style to the cell', () => {
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onRowPrepared = (event) => component.onRowPrepared(event);

      const event = <any>{
        data: {
          color: 'green',
        },
        rowType: 'data',
        cells: [
          {
            cellElement: {
              style: {
                borderLeft: '0px',
                borderLeftColor: 'red',
              },
            },
          },
        ],
      };
      mepGrid.gridOptions.onRowPrepared(event);

      expect(component.selectedNodesExtended).toEqual([]);
      expect(event.cells[0].cellElement.style.borderLeft).toEqual('4px solid');
      expect(event.cells[0].cellElement.style.borderLeftColor).toEqual(event.data.color);
    });
  });

  it('should not populate color property if tree is not found', () => {
    const treeId1 = '123';
    const treeId2 = '1234';
    const nameTree1 = 'Tree1';
    const nameTree2 = 'Tree2';
    const wbsTrees: WorkBreakdownTree[] = [
      { id: treeId1, name: nameTree1, color: undefined },
      { id: treeId2, name: nameTree2, color: undefined },
    ];
    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

    const forestId = 'forest1';
    const wbsNodes: WbsNode[] = [
      {
        id: '1',
        nodeName: 'node1',
        treeId: treeId1,
        forestId: forestId,
      },
      {
        id: '2',
        nodeName: 'node2',
        treeId: treeId2,
        forestId: forestId,
      },
    ];
    const expectedWbsNodes: WbsNodeExtended[] = [
      {
        id: '1',
        nodeName: 'node1',
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: undefined,
        isSelected: false,
      },
      {
        id: '2',
        nodeName: 'node2',
        treeId: treeId2,
        forestId: forestId,
        treeName: nameTree2,
        color: undefined,
        isSelected: false,
      },
    ];
    const treeIdColors = [];
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of(wbsNodes);
    spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));
    const fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeWbsNodesExtended).toEqual(expectedWbsNodes);
  });

  it('should update activeWbsNodesExtended list when customerWbsNodes$ changes', () => {
    const treeId1 = '123';
    const treeId2 = '1234';
    const nameTree1 = 'Tree1';
    const nameTree2 = 'Tree2';
    const colorTree1 = 'blue';
    const colorTree2 = 'red';
    const wbsTrees: WorkBreakdownTree[] = [
      { id: treeId1, name: nameTree1, color: colorTree1 },
      { id: treeId2, name: nameTree2, color: colorTree2 },
    ];
    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

    const forestId = 'forest1';
    const nodeId1 = '1';
    const nodeId2 = '2';
    const nodeName1 = 'node1';
    const nodeName2 = 'node2';
    const wbsNodes: WbsNode[] = [
      {
        id: nodeId1,
        nodeName: nodeName1,
        treeId: treeId1,
        forestId: forestId,
      },
    ];
    const wbsNodesUpdated: WbsNode[] = [
      {
        id: nodeId1,
        nodeName: nodeName1,
        treeId: treeId1,
        forestId: forestId,
      },
      {
        id: nodeId2,
        nodeName: nodeName2,
        treeId: treeId2,
        forestId: forestId,
      },
    ];
    const expectedWbsNodes: WbsNodeExtended[] = [
      {
        id: nodeId1,
        nodeName: nodeName1,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      },
    ];
    const treeIdColors = [
      { treeId: treeId1, color: colorTree1 },
      { treeId: treeId2, color: colorTree2 },
    ];
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = new BehaviorSubject<WbsNode[]>(wbsNodes);
    spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors)).and.returnValue(of(treeIdColors));

    const fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeWbsNodesExtended).toEqual(expectedWbsNodes);

    const expectedWbsNodesUpdated: WbsNodeExtended[] = [
      {
        id: nodeId1,
        nodeName: nodeName1,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: false,
      },
      {
        id: nodeId2,
        nodeName: nodeName2,
        treeId: treeId2,
        forestId: forestId,
        treeName: nameTree2,
        color: colorTree2,
        isSelected: false,
      },
    ];
    (wbsFacade.customerWbsNodes$ as BehaviorSubject<WbsNode[]>).next(wbsNodesUpdated);
    fixture.detectChanges();

    expect(component.activeWbsNodesExtended).toEqual(expectedWbsNodesUpdated);
  });

  it('initWbsFormControls should remove the wbs form control if the node that was removed', () => {
    const selectedNodes: WbsNodeExtended[] = [
      <WbsNodeExtended>{
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
      },
      <WbsNodeExtended>{
        id: '2',
        nodeName: 'node2',
        isSelected: true,
        treeName: 'WorkBreakdown3',
      },
      <WbsNodeExtended>{
        id: '3',
        nodeName: 'node3',
        isSelected: true,
        treeName: 'WorkBreakdown4',
      },
    ];

    const activeNodes: WbsNodeExtended[] = [
      <WbsNodeExtended>{
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
      },
      <WbsNodeExtended>{
        id: '2',
        nodeName: 'node2',
        isSelected: true,
        treeName: 'WorkBreakdown3',
      },
    ];

    const wbsTrees: WorkBreakdownTree[] = [
      { id: '124', name: 'WorkBreakdown2', color: 'blue' },
      { id: '345', name: 'WorkBreakdown3', color: 'red' },
      { id: '678', name: 'WorkBreakdown4', color: 'green' },
    ];
    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of(activeNodes);

    component.form = new FormBuilder().group({
      workBreakdowns: new FormBuilder().group({
        WorkBreakdown2: selectedNodes[0],
        WorkBreakdown3: selectedNodes[1],
        WorkBreakdown4: selectedNodes[2],
      }),
    });

    fixture.detectChanges();

    const expectedControls = {
      WorkBreakdown2: selectedNodes[0],
      WorkBreakdown3: selectedNodes[1],
    };

    expect(component.form.controls['workBreakdowns'].value).toEqual(expectedControls);
  });

  it('should add to selectedItemsExtended the selectedItems list if it is not empty', () => {
    const treeId1 = '123';
    const nameTree1 = 'Tree1';
    const colorTree1 = 'blue';
    const forestId = 'forest1';
    const nodeId1 = '1';
    const nodeName1 = 'node1';
    const wbsTrees: WorkBreakdownTree[] = [{ id: treeId1, name: nameTree1, color: colorTree1 }];
    const wbsNodes: WbsNodeExtended[] = [
      {
        id: nodeId1,
        nodeName: nodeName1,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: true,
      },
    ];
    const treeIdColors = [{ treeId: treeId1, color: colorTree1 }];
    const expectedWbsNodesUpdated: WbsNodeExtended[] = [
      {
        id: nodeId1,
        nodeName: nodeName1,
        treeId: treeId1,
        forestId: forestId,
        treeName: nameTree1,
        color: colorTree1,
        isSelected: true,
      },
    ];

    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOnProperty(wbsFacade, 'selectedNodesExtended$').and.returnValue(of(wbsNodes));
    spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors)).and.returnValue(of(treeIdColors));
    wbsFacade.customerWbsNodes$ = new BehaviorSubject<WbsNode[]>(wbsNodes);
    component.form = new FormBuilder().group({
      workBreakdowns: new FormBuilder().group({}),
    });
    fixture.detectChanges();

    expect(component.selectedNodesExtended).toEqual(expectedWbsNodesUpdated);
    expect(component.selectedItems).toEqual([]);
  });

  it('should set isSelected with true if node exists in selectedNodesExtended', () => {
    const selectedNodesExtended: WbsNodeExtended[] = [
      {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeId: '123',
        forestId: 'forestId',
        color: 'blue',
        treeName: 'WorkBreakdown2',
      },
      <WbsNodeExtended>{
        id: '2',
        nodeName: 'node2',
        isSelected: true,
        treeId: '456',
        forestId: 'forestId',
        color: 'red',
        treeName: 'WorkBreakdown3',
      },
      <WbsNodeExtended>{
        id: '3',
        nodeName: 'node3',
        isSelected: true,
        treeId: '789',
        forestId: 'forestId',
        color: 'green',
        treeName: 'WorkBreakdown4',
      },
    ];

    const activeNodes: WbsNode[] = [
      {
        id: '9999',
        nodeName: 'node1',
        treeId: '123',
        forestId: 'forestId',
      },
      {
        id: '2',
        nodeName: 'node2',
        treeId: '456',
        forestId: 'forestId',
      },
      {
        id: '4',
        nodeName: 'node4',
        treeId: '123',
        forestId: 'forestId',
      },
      {
        id: '5',
        nodeName: 'node5',
        treeId: '123',
        forestId: 'forestId',
      },
    ];

    const wbsTrees: WorkBreakdownTree[] = [
      { id: '123', name: 'WorkBreakdown2', color: 'blue' },
      { id: '456', name: 'WorkBreakdown3', color: 'red' },
      { id: '789', name: 'WorkBreakdown4', color: 'green' },
    ];
    const treeIdColors = [
      { treeId: '123', color: 'blue' },
      { treeId: '456', color: 'red' },
      { treeId: '789', color: 'green' },
    ];

    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of(activeNodes);
    spyOn(wbsFacade, 'getTreeIdColors').and.returnValue(of(treeIdColors));

    component.form = new FormBuilder().group({
      workBreakdowns: new FormBuilder().group({}),
    });
    component.selectedNodesExtended = selectedNodesExtended;

    fixture.detectChanges();

    const expectedActiveNodes: WbsNodeExtended[] = [
      {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeId: '123',
        forestId: 'forestId',
        color: 'blue',
        treeName: 'WorkBreakdown2',
      },
      {
        id: '2',
        nodeName: 'node2',
        isSelected: true,
        treeId: '456',
        forestId: 'forestId',
        color: 'red',
        treeName: 'WorkBreakdown3',
      },
      {
        id: '4',
        nodeName: 'node4',
        isSelected: false,
        treeId: '123',
        forestId: 'forestId',
        color: 'blue',
        treeName: 'WorkBreakdown2',
      },
      {
        id: '5',
        nodeName: 'node5',
        isSelected: false,
        treeId: '123',
        forestId: 'forestId',
        color: 'blue',
        treeName: 'WorkBreakdown2',
      },
    ];

    expect(component.activeWbsNodesExtended).toEqual(expectedActiveNodes);
  });

  describe('ManageExtendedWbsComponent', () => {
    it('should not be visible if isManageWbsVisible is false', () => {
      component.onCloseManageWbsSliderClicked();
      fixture.detectChanges();

      const manageExtendedWbsComponent = fixture.debugElement.query(By.directive(ManageExtendedWbsComponent));
      expect(manageExtendedWbsComponent).toBeNull();
    });
  });


  describe('manageSliderPanelDisplayChanged', () => {
    it('should emit true when ManageWbs panel opens', () => {
      spyOn(component.manageSliderPanelDisplayChanged, 'emit');

      component.onManageWbsClicked();

      expect(component.manageSliderPanelDisplayChanged.emit).toHaveBeenCalledWith(true);
    });

    it('should emit false when ManageWbs panel closes', () => {
      spyOn(component.manageSliderPanelDisplayChanged, 'emit');
     
      component.onCloseManageWbsSliderClicked();

      expect(component.manageSliderPanelDisplayChanged.emit).toHaveBeenCalledWith(false);
    });
  });


  it('should set the manage panel width', () => {
    component.managePanelWidth = '581';
    component.onManageWbsClicked();
    fixture.detectChanges();

    const manageExtendedWbsComponent = fixture.debugElement
      .query(By.directive(ManageExtendedWbsComponent))
      .injector.get(ManageExtendedWbsComponent);

    expect(manageExtendedWbsComponent.panelWidth).toEqual('581');
  });
});
