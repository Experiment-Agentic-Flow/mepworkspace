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
  const mockList = <any>[{"id":"fc22bf07-ef55-4ffb-9787-349121dae645","userId":"040403df-2b33-4390-8bcf-fa689ddf5aac","name":"dummy","originalFileName":"dummy","imagePath":"https://dev-content.mepdevelopment.com/mep-300000003796231-bdbb036818da48a48357636e60bfdce5.svg","pngPath":"https://dev-content.mepdevelopment.com/mep-300000003796231-bdbb036818da48a48357636e60bfdce5.png","thumbnailPath":"https://dev-content.mepdevelopment.com/mep-300000003796231-bdbb036818da48a48357636e60bfdce5-thumb.png","estimateId":"c8d84f0e-7d66-4669-a870-08f99042a733","scaleId":"5f66116e-cbe4-41ad-8214-1c3b42954c72","scale":{"id":"5f66116e-cbe4-41ad-8214-1c3b42954c72","identifier":null,"name":"1/32\" = 1'","screenLength":0.03125,"screenUnitType":"Imperial_Inches","screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1,"drawingUnitType":"Imperial_Feet","drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1,"order":0,"createdOn":"2021-08-31T06:46:18.144Z","createdBy":null},"rotation":0,"pageNumber":1,"order":0.001,"status":0,"createdDate":"2022-02-17T12:58:48.697Z","isDigitalDrawing":true,"hasAnnotations":true},{"id":"73372d05-2eb7-449f-ab31-601d9f8d6685","userId":"040403df-2b33-4390-8bcf-fa689ddf5aac","name":"dummy (1)","originalFileName":"dummy","imagePath":"https://dev-content.mepdevelopment.com/mep-300000003796231-3ab4ae06d4384a2b87bf7df00edc2cc7.svg","pngPath":"https://dev-content.mepdevelopment.com/mep-300000003796231-3ab4ae06d4384a2b87bf7df00edc2cc7.png","thumbnailPath":"https://dev-content.mepdevelopment.com/mep-300000003796231-3ab4ae06d4384a2b87bf7df00edc2cc7-thumb.png","estimateId":"c8d84f0e-7d66-4669-a870-08f99042a733","scaleId":"Not Set","scale":null,"rotation":0,"pageNumber":1,"order":2.001,"status":0,"createdDate":"2022-02-17T13:01:57.293Z","isDigitalDrawing":true,"hasAnnotations":true}];
  const gridMockData = <any>{
    rowType: 'data',
    data: mockList,
    selectedRowKeys: ['dummy-id'],
    selectedRowsData: mockList[0],
    rowElement: {
      classList: {
        add: () => {}
      }
    }
  }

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
        {id: '1', name: 'dummy1'},
        {id: '2', name: 'dummy2'},
      ]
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
      imports: [
        TranslocoLocaleModule,
        TranslocoTestingModule
      ],
      declarations: [ 
        CompareDrawingsListComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        TranslocoService,
        { provide: CompareDrawingsListGridConfig, useFactory: () => compareDrawingsListGridConfigStub },
      ]
    })
    .compileComponents();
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
    spyOn(component, 'onSelectionChanged')
    fixture.detectChanges();
    component.gridOptions.onSelectionChanged(gridMockData);
    expect(component.onSelectionChanged).toHaveBeenCalled();
  });

  it('should receive drawings list as an input and load the grid', () => {
    component.drawingsList = mockList;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("#drawingCompareList")).toBeTruthy();
  });

  it('should emit the row selection event to the drawing base for drawing compare', () => {
    spyOn(component.drawingSelectedForComparison, 'emit');
    fixture.detectChanges();
    component.onSelectionChanged(gridMockData);
    expect(component.drawingSelectedForComparison.emit).toHaveBeenCalled();
  });

  it('should not emit the row selection event to the drawing base for drawing compare', () => {
    spyOn(component.drawingSelectedForComparison, 'emit');
    const gridMockDataClone = {...gridMockData, selectedRowKeys: [] };
    fixture.detectChanges();
    component.onSelectionChanged(gridMockDataClone);
    expect(component.drawingSelectedForComparison.emit).not.toHaveBeenCalled();
  });

  it('should disable the rows if it hasAnnotations ', () => {
    const gridMockDataClone = {...gridMockData, rowType: 'data', data: { hasAnnotations: true }  };
    spyOn(gridMockData.rowElement.classList, 'add');
    fixture.detectChanges();
    component.onRowPrepared(gridMockDataClone);    
    expect(gridMockData.rowElement.classList.add).toHaveBeenCalled();
  });
  
  it('should not disable the rows if rowType is not "data" and it has no hasAnnotations', () => {
    const gridMockDataClone = {...gridMockData, rowType: 'notData', data: { hasAnnotations: false}  };
    spyOn(gridMockDataClone.rowElement.classList, 'add');
    fixture.detectChanges();
    component.onRowPrepared(gridMockDataClone);
    expect(gridMockDataClone.rowElement.classList.add).not.toHaveBeenCalled();
  });

  it('should not disable the rows if rowType is "data" and it has no hasAnnotations', () => {
    const gridMockDataClone = {...gridMockData, rowType: 'data', data: { hasAnnotations: false}  };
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