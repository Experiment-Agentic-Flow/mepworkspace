import { MockComponent } from 'ng-mocks';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentViewType, createSelectionOptions, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import DataSource from 'devextreme/data/data_source';
import { of } from 'rxjs';

import { ProcurementListGridComponent } from './procurement-list-grid.component';
import { StateService } from '../application-services/state.service';
import { ProcurementListGridConfigFactory } from './configuration/procurement-list-grid-config-factory';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ProcurementListGridComponent', () => {
  let component: ProcurementListGridComponent;
  let fixture: ComponentFixture<ProcurementListGridComponent>;

  const stateServiceStub = {
    contentViewType$: of(ContentViewType.NAMechanical),
  };

  const gridConfig = <any>{
    options: <any>{
      editing: {
        mode: undefined,
      },
      scrolling: {
        showScrollbar: undefined,
      },
      filterRow: undefined,
      paging: {
        pageSize: undefined,
      },
      onContentReady: undefined,
      onEditorPreparing: undefined,
      onToolbarPreparing: undefined,
      onOptionChanged: undefined,
      onSelectionChanged: undefined,
      onRowRemoved: undefined,
      columns: [
        {
          dataField: 'catalogNumber',
        },
      ],
    },
  };

  const gridConfigFactoryStub = {
    getGridOptions() {
      return gridConfig.options;
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcurementListGridComponent, MockComponent(MEPGridComponent)],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProcurementListGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isAlive to false when ngOnDestroy() is called', () => {
    component.isAlive = true;
    fixture.detectChanges();

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.isAlive).toEqual(false);
  });

  it('should set specific configuration to the grid', () => {
    component.dataSource = new DataSource({
      store: {
        type: 'array',
        key: 'id',
        data: [<any>{ sizes: '1', quantity: 10 }, <any>{ sizes: '1', quantity: 20 }, <any>{ sizes: '2', quantity: 10 }],
      },
    });
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    expect(mepGrid).toBeTruthy();
    expect(mepGrid.gridOptions.remoteOperations).toEqual(true);
    expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
    expect(mepGrid.gridOptions.paging.pageSize).toEqual(100);
    expect(mepGrid.gridOptions.selection).toEqual(
      createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'always',
        allowSelectAll: true,
      })
    );
  });

  it('should emit the currently selected items when the selection changes', () => {
    const onSelectionChangedEventArgs = {
      selectedRowsData: [],
    };

    spyOn(component.numberOfSelectedItems, 'emit');

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    mepGrid.gridOptions.onSelectionChanged(onSelectionChangedEventArgs);

    expect(component.numberOfSelectedItems.emit).toHaveBeenCalled();
  });
});
