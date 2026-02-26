import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CompareDrawingsListComponent } from './compare-drawings-list.component';
import { TranslocoService } from '@jsverse/transloco';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { CompareDrawingsListGridConfig } from './configuration/compare-drawings-list-grid-config';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { FoldersTreeViewComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { EMPTY, of } from 'rxjs';
import { DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingGridColumnDefinition } from '@hcworkspace/shared/estimating/drawings/feature';

describe('CompareDrawingsListComponent', () => {
  const DrawingGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
    hasAnnotations: {
      dataField: 'hasAnnotations',
    },
    scale: {
      dataField: 'scale',
    },
    uploaded: {
      dataField: 'uploaded',
    },
  };

  const mockList = <any>[
    {
      id: '7ba94b19-ae8f-4e0d-a0e1-a64cd5c4e6c8',
      userId: '040403df-2b33-4390-8bcf-fa689ddf5aac',
      name: 'dummy',
      originalFileName: 'dummy',
      imagePath: 'https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.svg',
      thumbnailPath: 'https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.png',
      estimateId: '4d6bdd0c-113f-40f0-b84d-7e1532275388',
      scaleId: 'f75af480-7be4-4f8f-a184-9a8dbaf043f0',
      scale: {
        id: 'f75af480-7be4-4f8f-a184-9a8dbaf043f0',
        identifier: null,
        name: '3/32" = 1\'',
        screenLength: 0.09375,
        screenUnitType: 'Imperial_Inches',
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1,
        drawingUnitType: 'Imperial_Feet',
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
        order: 2,
      },
      rotation: 0,
      pageNumber: 0,
      order: 0,
      status: 1,
      isDigitalDrawing: true,
      hasAnnotations: true,
      createdDate: null,
    },
    {
      id: '7ba94b19-ae8f-4e0d-a0e1-a64cd5c4e6c8',
      userId: '040403df-2b33-4390-8bcf-fa689ddf5aac',
      name: 'dummy 2',
      originalFileName: 'dummy 2',
      imagePath: 'https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.svg',
      thumbnailPath: 'https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.png',
      estimateId: '4d6bdd0c-113f-40f0-b84d-7e1532275388',
      scaleId: 'f75af480-7be4-4f8f-a184-9a8dbaf043f0',
      scale: {
        id: 'f75af480-7be4-4f8f-a184-9a8dbaf043f0',
        identifier: null,
        name: '3/32" = 1\'',
        screenLength: 0.09375,
        screenUnitType: 'Imperial_Inches',
        screenUoM: { id: '5786b056abcf3357ba547080', name: 'Inches', abbreviation: 'In', isMetric: false },
        drawingLength: 1,
        drawingUnitType: 'Imperial_Feet',
        drawingUoM: { id: '57868145abcf3357ba547073', name: 'Feet', abbreviation: 'ft', isMetric: false },
        scaleType: 1,
        order: 2,
      },
      rotation: 0,
      pageNumber: 0,
      order: 0,
      status: 1,
      isDigitalDrawing: true,
      createdDate: null,
    },
    {
      id: '7ba94b19-ae8f-4e0d-a0e1-a64cd5c4e6c8',
      userId: '040403df-2b33-4390-8bcf-fa689ddf5aac',
      name: 'dummy 3',
      originalFileName: 'dummy 3',
      imagePath: 'https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.svg',
      thumbnailPath: 'https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.png',
      estimateId: '4d6bdd0c-113f-40f0-b84d-7e1532275388',
      scaleId: 'f75af480-7be4-4f8f-a184-9a8dbaf043f0',
      scale: null,
      rotation: 0,
      pageNumber: 0,
      order: 0,
      status: 1,
      isDigitalDrawing: true,
      hasAnnotations: true,
      createdDate: null,
    },
  ];
  const gridMockData = <any>{
    rowType: 'data',
    data: mockList,
    selectedRowKeys: ['dummy-id'],
    selectedRowsData: mockList[0],
    rowElement: {
      classList: {
        add: () => {},
      },
    },
  };


  const getMockGridOptions = () => {
    return {
      editing: {
        mode: undefined,
        allowUpdating: false,
      },
      columns: [
        {
          dataField: 'catalogNumber',
        },
        {
          dataField: 'itemDescription',
        },
      ],
      dataSource: [
        { id: '1', name: 'dummy1' },
        { id: '2', name: 'dummy2' },
      ],
    };
  };

  const compareDrawingsListGridConfigStub = {
    getGridOptions() {
      return {
        editing: {},
        hoverStateEnabled: false,
        scrolling: { showScrollbar: '' },
        toolbarOptions: { 
          visible: false,
          elementAttr: {},
        },
      };
    },
  };

  let component: CompareDrawingsListComponent;
  let fixture: ComponentFixture<CompareDrawingsListComponent>;

  afterEach(() => {    
    jest.clearAllMocks();
  });

  beforeEach(async () => {
    const drawingsFacade = {
      currentActiveDrawings$: of([]),
      selectedDrawing$: EMPTY,
    };

    TestBed.overrideProvider(DrawingGridColumnDefinition, { useFactory: () => DrawingGridColumnDefinitionMock }); // Required when overiding providers at component level.
    TestBed.overrideProvider(CompareDrawingsListGridConfig, { useFactory: () => compareDrawingsListGridConfigStub }); // Required when overiding providers at component level.
    await TestBed.configureTestingModule({
      imports: [TranslocoLocaleModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        CompareDrawingsListComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
        MockComponent(FoldersTreeViewComponent)
      ],
      providers: [
        TranslocoService,
        { provide: CompareDrawingsListGridConfig, useFactory: () => compareDrawingsListGridConfigStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onSelectionChanged', () => {
    it('should set the datasource on the grid and only include digital drawings and omit the current drawing', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.currentActiveDrawings$ = of(<any>[
        { id: '1', name: 'dummy1', isDigitalDrawing: true },
        { id: '2', name: 'dummy2', isDigitalDrawing: true },
        { id: '3', name: 'dummy3', isDigitalDrawing: true },
        { id: '4', name: 'Non Digital', isDigitalDrawing: false },
      ]);
      drawingsFacade.selectedDrawing$ = of(<any>{ id: '1', name: 'dummy1', isDigitalDrawing: true });

      component.ngOnInit();

      expect(component.gridOptions.dataSource).toEqual([ 
        { id: '2', name: 'dummy2', isDigitalDrawing: true },
        { id: '3', name: 'dummy3', isDigitalDrawing: true }
      ]);
    });
  });

  describe('onUnmanagedDrawingSelection', () => {
    it('should set the Current Drawings Selection to unmanaged', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.setCurrentDrawingsSelection = jest.fn();
      
      component.onUnmanagedDrawingSelection();

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledWith({ type: DrawingsSelectionOptions.unmanaged  });
    });
  });

  describe('onFolderSelectionChanged', () => {
    it('should set the Current Drawings Selection to all when the folder is null', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.setCurrentDrawingsSelection = jest.fn();
      
      component.onFolderSelectionChanged(null);

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledWith({ type: DrawingsSelectionOptions.all  });
    });

    it('should set the Current Drawings Selection to all when the folder is not selected', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.setCurrentDrawingsSelection = jest.fn();
      
      component.onFolderSelectionChanged(<any>{selected: false});

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledWith({ type: DrawingsSelectionOptions.all  });
    });

    it('should set the Current Drawings Selection to folder wit the name and id', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.setCurrentDrawingsSelection = jest.fn();
      
      component.onFolderSelectionChanged(<any>{id: '1', name: 'Folder123', selected: true});

      expect(drawingsFacade.setCurrentDrawingsSelection).toHaveBeenCalledWith({ type: DrawingsSelectionOptions.folder, id: '1', name: 'Folder123' });
    });
  });

  describe('Unmanaged Drawings Link', () => {
    it('should show the unmanaged drawings link if unmanagedDrawings is greater than 0', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.unmanagedActiveDrawings$ = of(<any>[{id: "123"}]);
      
      const fixture = TestBed.createComponent(CompareDrawingsListComponent);
      fixture.detectChanges();

      const unmanagedDrawingsLink = fixture.debugElement.query(By.css('.unmanaged-drawings-button'));

      expect(unmanagedDrawingsLink).toBeTruthy();
    });

    it('should hide the unmanaged drawings link if unmanagedDrawings is 0', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.unmanagedActiveDrawings$ = of(<any>[]);
      
      const fixture = TestBed.createComponent(CompareDrawingsListComponent);
      fixture.detectChanges();

      const unmanagedDrawingsLink = fixture.debugElement.query(By.css('.unmanaged-drawings-button'));

      expect(unmanagedDrawingsLink).toBeFalsy();
    });
  });

  it('should create a grid options for mep-grid', () => {
    const configSpy = jest.spyOn(component, 'getGridConfigs');
    component.ngOnInit();
    expect(configSpy).toHaveBeenCalled();
  });

  it('should run onSelectionChanged default config method', () => {
    jest.spyOn(component, 'onSelectionChanged');
    fixture.detectChanges();
    component.gridOptions.onSelectionChanged(gridMockData);
    expect(component.onSelectionChanged).toHaveBeenCalled();
  });

  it('should emit the row selection event to the drawing base for drawing compare', () => {
    jest.spyOn(component.drawingSelectedForComparison, 'emit');
    fixture.detectChanges();
    component.onSelectionChanged(gridMockData);
    expect(component.drawingSelectedForComparison.emit).toHaveBeenCalled();
  });

  it('should not emit the row selection event to the drawing base for drawing compare', () => {
    jest.spyOn(component.drawingSelectedForComparison, 'emit');
    const gridMockDataClone = { ...gridMockData, selectedRowKeys: [] };
    fixture.detectChanges();
    component.onSelectionChanged(gridMockDataClone);
    expect(component.drawingSelectedForComparison.emit).not.toHaveBeenCalled();
  });

  it('should set specific configuration to the mep-grid', () => {
    component.gridOptions = getMockGridOptions();

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid).toBeTruthy();
    expect(mepGrid.gridOptions).toBeDefined();
    expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    expect(mepGrid.gridOptions.editing.mode).toBeUndefined();
  });

  it('should clear the grid row selection', () => {
    component.gridOptions = getMockGridOptions();
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    component.clearRowSelection();
    fixture.detectChanges();
    expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
  });

  describe('getGridConfigs', () => {
    it('should create the grid options', () => {
      const compareDrawingsListGridConfig = TestBed.inject(CompareDrawingsListGridConfig);
      jest.spyOn(compareDrawingsListGridConfig, 'getGridOptions').mockReturnValue(<any>{
        scrolling: { showScrollbar: '' },
        toolbarOptions: { 
          visible: false,
          elementAttr: {},
        },
      });
      
      const fixture = TestBed.createComponent(CompareDrawingsListComponent);
      component = fixture.componentInstance;
      component.getGridConfigs();

      expect(component.gridOptions).toEqual(expect.objectContaining({                 
        toolbarOptions: {
          visible: true,
          elementAttr: { id: 'drawingCompareList' }
        },
        searchPanel: { 
          visible: true, 
          width: 240, 
          placeholder: 'sharedDrawingCompareFeature.compareDrawingsList.searchPlaceholder'
        }
      }));
    });
  });
});
