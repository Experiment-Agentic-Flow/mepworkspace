import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CompareDrawingsListComponent } from './compare-drawings-list.component';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockDirective } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { CompareDrawingsListGridConfig } from './configuration/compare-drawings-list-grid-config';

describe('CompareDrawingsListComponent', () => {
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
      };
    },
  };

  let component: CompareDrawingsListComponent;
  let fixture: ComponentFixture<CompareDrawingsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoLocaleModule, TranslocoTestingModule],
      declarations: [
        CompareDrawingsListComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        TranslocoService,
        { provide: CompareDrawingsListGridConfig, useFactory: () => compareDrawingsListGridConfigStub },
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

  it('should update the drawing list when inputs changed', waitForAsync(() => {
    component.drawingsList = mockList;
    fixture.detectChanges();
    expect(component._drawingsList).toBe(mockList);
  }));

  it('should create a grid options for mep-grid', () => {
    const configSpy = spyOn(component, 'getGridConfigs');
    component.ngOnInit();
    expect(configSpy).toHaveBeenCalled();
  });

  it('should run onSelectionChanged default config method', () => {
    spyOn(component, 'onSelectionChanged');
    fixture.detectChanges();
    component.gridOptions.onSelectionChanged(gridMockData);
    expect(component.onSelectionChanged).toHaveBeenCalled();
  });

  it('should receive drawings list as an input and load the grid', () => {
    component.drawingsList = mockList;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#drawingCompareList')).toBeTruthy();
  });

  it('should emit the row selection event to the drawing base for drawing compare', () => {
    spyOn(component.drawingSelectedForComparison, 'emit');
    fixture.detectChanges();
    component.onSelectionChanged(gridMockData);
    expect(component.drawingSelectedForComparison.emit).toHaveBeenCalled();
  });

  it('should not emit the row selection event to the drawing base for drawing compare', () => {
    spyOn(component.drawingSelectedForComparison, 'emit');
    const gridMockDataClone = { ...gridMockData, selectedRowKeys: [] };
    fixture.detectChanges();
    component.onSelectionChanged(gridMockDataClone);
    expect(component.drawingSelectedForComparison.emit).not.toHaveBeenCalled();
  });

  it('should disable the rows if it hasAnnotations ', () => {
    const gridMockDataClone = { ...gridMockData, rowType: 'data', data: { hasAnnotations: true } };
    spyOn(gridMockData.rowElement.classList, 'add');
    fixture.detectChanges();
    component.onRowPrepared(gridMockDataClone);
    expect(gridMockData.rowElement.classList.add).toHaveBeenCalled();
  });

  it('should not disable the rows if rowType is not "data" and it has no hasAnnotations', () => {
    const gridMockDataClone = { ...gridMockData, rowType: 'notData', data: { hasAnnotations: false } };
    spyOn(gridMockDataClone.rowElement.classList, 'add');
    fixture.detectChanges();
    component.onRowPrepared(gridMockDataClone);
    expect(gridMockDataClone.rowElement.classList.add).not.toHaveBeenCalled();
  });

  it('should not disable the rows if rowType is "data" and it has no hasAnnotations', () => {
    const gridMockDataClone = { ...gridMockData, rowType: 'data', data: { hasAnnotations: false } };
    spyOn(gridMockDataClone.rowElement.classList, 'add');
    fixture.detectChanges();
    component.onRowPrepared(gridMockDataClone);
    expect(gridMockDataClone.rowElement.classList.add).not.toHaveBeenCalled();
  });

  it('should set specific configuration to the mep-grid', () => {
    component.drawingsList = mockList;
    component.gridOptions = getMockGridOptions();

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid).toBeTruthy();
    expect(mepGrid.gridOptions).toBeDefined();
    expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    expect(mepGrid.gridOptions.editing.mode).toBeUndefined();
  });

  it('should clear the grid row selection', () => {
    component.drawingsList = mockList;
    component.gridOptions = getMockGridOptions();
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() {} } } };
    spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    component.clearRowSelection();
    fixture.detectChanges();
    expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
  });
});
