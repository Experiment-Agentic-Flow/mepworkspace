import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { VersionDrawingsComponent } from './version-drawings.component';
import { VersionDrawingsConfig } from './configuration/version-drawings.config';
import { MockComponent, MockService } from 'ng-mocks';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('VersionDrawingsComponent', () => {
  let component: VersionDrawingsComponent;
  let fixture: ComponentFixture<VersionDrawingsComponent>;

  const versionDrawingsConfigMock = {
    getGridOptions() {
      return {
        sorting: {
          mode: '',
        },
        editing: {
          allowUpdating: false,
        },
        scrolling: {
          showScrollbar: '',
        },
        paging: {
          pageSize: 0,
          enabled: false,
        },
        selectedRowKeys: [],
        selection: {
          mode: 'multiple',
          showRowSelector: true,
          showCheckBoxesMode: 'always',
          selectAllMode: 'allPages',
        },
        remoteOperations: false,
        dataSource: {
          data: [{ id: 'test' }],
        },
        hoverStateEnabled: false,
        searchPanel: {
          visible: true,
        },
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
        columns: [{ dataField: 'name', sortOrder: 'asc' }, { dataField: 'versionText' }],
      };
    },
  };

  const partialExpectedGridOptions = {
    keyExpr: 'id',
    sorting: {
      mode: 'single',
    },
    editing: {
      allowUpdating: false,
    },
    scrolling: {
      showScrollbar: 'onHover',
      mode: 'infinite',
    },
    selectedRowKeys: [],
    hoverStateEnabled: true,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VersionDrawingsComponent, MockComponent(MEPGridComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: VersionDrawingsConfig, useFactory: () => versionDrawingsConfigMock }],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(VersionDrawingsComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          deselectAll() {},
          selectAll() {},
          option() {},
          columnOption() {},
        },
      },
    };

    fixture.detectChanges();

    spyOn(component.close, 'emit');
    spyOn(component.continueToLink, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      createComponent();
      expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
    });
    it('gridOptions.selection.selectionValueChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onHeaderCheckboxSelectionValueChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      mepGrid.gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });

    it('gridOptions.onSelectionChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onRowSelectionChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ selectedRowKeys: [], component: { totalCount() {} } };
      mepGrid.gridOptions.onSelectionChanged(mockEventData);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith(mockEventData);
    });
  });

  describe('configureGridOptions', () => {
    it('should set the selectedRowKeys to the initially selected drawings', () => {
      createComponent();
      component.initiallySelectedDrawings = <any>[{ id: 'test' }, { id: 'test2' }];

      component.ngOnInit();

      expect(component.gridOptions.selectedRowKeys).toEqual(<any>['test', 'test2']);
    });
  });

  describe('onHeaderCheckboxSelectionValueChanged', () => {
    it("should call grid's selectAll when checkbox is checked", () => {
      createComponent();
      const mockEventData = <any>{ value: true };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jasmine.createSpy('selectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("should call grid's deselectAll when checkbox is unchecked", () => {
      createComponent();
      const mockEventData = <any>{ value: false };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          deselectAll: jasmine.createSpy('deselectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('onRowSelectionChanged', () => {
    it('should disable toolbar actions while converting the drawings', () => {
      createComponent();
      const mockEvent = {
        selectedRowKeys: ['1'],
        component: { totalCount: () => 1 },
        selectedRowsData: <any>[{ id: 'test', name: 'test', isConverting: true }],
      };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should check the header checkbox if all rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: ['1'], component: { totalCount: () => 1 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(true);
    });

    it('should uncheck the header checkbox if all rows are unselected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [], component: { totalCount: () => 999 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should set the header checkbox in a mixed mode if some rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [1, 2], component: { totalCount: () => 5 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(undefined);
    });

    it('should set the header checkbox and drawingsSelected', () => {
      createComponent();
      const selectedRowsDataMock = [
        {
          id: 'test',
          userId: '',
          name: '',
          originalFileName: '',
          thumbnailPath: '',
          estimateId: '',
          scaleId: '',
          rotation: 0,
          drawingStatus: '',
          pageNumber: 0,
          order: 0,
          isConverting: false,
          createdDate: '',
          scale: undefined,
          isDigitalDrawing: false,
          isNoDrawing: false,
          status: null,
          hasAnnotations: false,
        },
      ] as Drawing[];
      const mockEvent = {
        selectedRowKeys: [1],
        component: { totalCount: () => 5 },
        selectedRowsData: selectedRowsDataMock,
      };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(undefined);
      expect(component.drawingsSelected).toEqual(selectedRowsDataMock);
      expect(component.drawingsSelectedQuantity).toEqual(selectedRowsDataMock.length);
    });
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      createComponent();
      expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
    });
    it('gridOptions.selection.selectionValueChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onHeaderCheckboxSelectionValueChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      mepGrid.gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });

    it('gridOptions.onSelectionChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onRowSelectionChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ selectedRowKeys: [], component: { totalCount() {} } };
      mepGrid.gridOptions.onSelectionChanged(mockEventData);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith(mockEventData);
    });
  });

  describe('onHeaderCheckboxSelectionValueChanged', () => {
    it("should call grid's selectAll when checkbox is checked", () => {
      createComponent();
      const mockEventData = <any>{ value: true };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jasmine.createSpy('selectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("should call grid's deselectAll when checkbox is unchecked", () => {
      createComponent();
      const mockEventData = <any>{ value: false };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          deselectAll: jasmine.createSpy('deselectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('onRowSelectionChanged', () => {
    it('should disable toolbar actions while converting the drawings', () => {
      createComponent();
      const mockEvent = {
        selectedRowKeys: ['1'],
        component: { totalCount: () => 1 },
        selectedRowsData: <any>[{ id: 'test', name: 'test', isConverting: true }],
      };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should check the header checkbox if all rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: ['1'], component: { totalCount: () => 1 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(true);
    });

    it('should uncheck the header checkbox if all rows are unselected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [], component: { totalCount: () => 999 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should set the header checkbox in a mixed mode if some rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [1, 2], component: { totalCount: () => 5 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(undefined);
    });

    it('should set the header checkbox and drawingsSelected', () => {
      createComponent();
      const selectedRowsDataMock = [
        {
          id: 'test',
          userId: '',
          name: '',
          originalFileName: '',
          thumbnailPath: '',
          estimateId: '',
          scaleId: '',
          rotation: 0,
          drawingStatus: '',
          pageNumber: 0,
          order: 0,
          isConverting: false,
          createdDate: '',
          scale: undefined,
          isDigitalDrawing: false,
          isNoDrawing: false,
          status: null,
          hasAnnotations: false,
        },
      ] as Drawing[];
      const mockEvent = {
        selectedRowKeys: [1],
        component: { totalCount: () => 5 },
        selectedRowsData: selectedRowsDataMock,
      };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(undefined);
      expect(component.drawingsSelected).toEqual(selectedRowsDataMock);
      expect(component.drawingsSelectedQuantity).toEqual(selectedRowsDataMock.length);
    });
  });

  describe('cancelClicked', () => {
    it('should close the Version Drawings modal', () => {
      createComponent();
      component.cancelClicked();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('continueClicked', () => {
    it('should emit the selected Drawings', () => {
      createComponent();
      component.drawingsSelected = <any>[{ id: 'test' }];
      component.continueClicked();

      expect(component.continueToLink.emit).toHaveBeenCalledWith(<any>[{ id: 'test' }]);
    });
  });
});
