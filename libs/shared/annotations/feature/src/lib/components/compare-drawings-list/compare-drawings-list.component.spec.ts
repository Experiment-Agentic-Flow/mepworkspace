import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular';
import { CompareDrawingsListComponent } from './compare-drawings-list.component';
import { TranslocoService } from '@ngneat/transloco';
import { DrawingGridColumnDefinition } from 'libs/shared/drawings/feature/src/lib/components/drawing-grid/configuration/drawing-grid-column-definition';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { ScalesService } from 'libs/shared/drawings/feature/src/lib/services/scales.service';
import { of } from 'rxjs';

describe('CompareDrawingsListComponent', () => {
  const mockList = <any>[{"id":"7ba94b19-ae8f-4e0d-a0e1-a64cd5c4e6c8","userId":"040403df-2b33-4390-8bcf-fa689ddf5aac","name":"dummy","originalFileName":"dummy","imagePath":"https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.svg","thumbnailPath":"https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.png","estimateId":"4d6bdd0c-113f-40f0-b84d-7e1532275388","scaleId":"f75af480-7be4-4f8f-a184-9a8dbaf043f0","scale":{"id":"f75af480-7be4-4f8f-a184-9a8dbaf043f0","identifier":null,"name":"3/32\" = 1'","screenLength":0.09375,"screenUnitType":"Imperial_Inches","screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1,"drawingUnitType":"Imperial_Feet","drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1,"order":2},"rotation":0,"pageNumber":0,"order":0,"status":1,"isDigitalDrawing":true,"hasAnnotations":true,"createdDate":null},{"id":"7ba94b19-ae8f-4e0d-a0e1-a64cd5c4e6c8","userId":"040403df-2b33-4390-8bcf-fa689ddf5aac","name":"dummy 2","originalFileName":"dummy 2","imagePath":"https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.svg","thumbnailPath":"https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.png","estimateId":"4d6bdd0c-113f-40f0-b84d-7e1532275388","scaleId":"f75af480-7be4-4f8f-a184-9a8dbaf043f0","scale":{"id":"f75af480-7be4-4f8f-a184-9a8dbaf043f0","identifier":null,"name":"3/32\" = 1'","screenLength":0.09375,"screenUnitType":"Imperial_Inches","screenUoM":{"id":"5786b056abcf3357ba547080","name":"Inches","abbreviation":"In","isMetric":false},"drawingLength":1,"drawingUnitType":"Imperial_Feet","drawingUoM":{"id":"57868145abcf3357ba547073","name":"Feet","abbreviation":"ft","isMetric":false},"scaleType":1,"order":2},"rotation":0,"pageNumber":0,"order":0,"status":1,"isDigitalDrawing":true,"createdDate":null},{"id":"7ba94b19-ae8f-4e0d-a0e1-a64cd5c4e6c8","userId":"040403df-2b33-4390-8bcf-fa689ddf5aac","name":"dummy 3","originalFileName":"dummy 3","imagePath":"https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.svg","thumbnailPath":"https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.png","estimateId":"4d6bdd0c-113f-40f0-b84d-7e1532275388","scaleId":"f75af480-7be4-4f8f-a184-9a8dbaf043f0","scale":null,"rotation":0,"pageNumber":0,"order":0,"status":1,"isDigitalDrawing":true,"hasAnnotations":true,"createdDate":null}];
  const gridMockData = {
    rowType: 'data',
    data: mockList,
    selectedRowKeys: ['dummy-id']
  }
  const scalesServiceStub = {
    scales$: of([]),
  };
  /* const mockGridOptions = (): Partial<MEPGridOptions> => {
    return {
      columns: [{ caption: 'col1', dataField: 'field1' }, { caption: 'col2', dataField: 'field2' }]
    };
  }; */
  let component: CompareDrawingsListComponent;
  let fixture: ComponentFixture<CompareDrawingsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoLocaleModule,
        TranslocoTestingModule,
        DxDataGridModule
      ],
      declarations: [ CompareDrawingsListComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        DrawingGridColumnDefinition,
        TranslocoService,
        ScalesFacade, 
        StateService,
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        provideMockStore()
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

  it('should create a grid options for mep-grid', () => {
    const configSpy = spyOn(component, 'getGridConfigs');
    component.ngOnInit();
    expect(configSpy).toHaveBeenCalled();
  });

  it('should get columns required for mep-grid', () => {
    const columnFieldsMock = [{ caption: 'col1', dataField: 'field1' }, { caption: 'col2', dataField: 'field2' }]
    component.gridOptions.columns = columnFieldsMock;
    component.getColumns();
    expect(component.gridOptions.columns.length).toBe(2);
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
    expect(component.drawingSelectedForComparison.emit).toHaveBeenCalledWith(true);
  });
});
