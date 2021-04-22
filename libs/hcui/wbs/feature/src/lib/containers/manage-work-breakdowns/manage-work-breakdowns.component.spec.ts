
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageWorkBreakdownsComponent } from './manage-work-breakdowns.component';
import { WbsFacade } from 'libs/hcui/wbs/data-access/src/lib/+state/wbs.facade';
import { of } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';

describe('ManageWorkBreakdownsComponent', () => {
  let component: ManageWorkBreakdownsComponent;
  let fixture: ComponentFixture<ManageWorkBreakdownsComponent>;

  const wbsFacadeStub = <any>{
    customerWbsNodes$: of(),
    toggleManageWbsSlider() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ ManageWorkBreakdownsComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCancel() should call toggleManageWbsSlider with false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');

    component.onCancel()
    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('should set the grid options', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.gridOptions = <any>{
      editing: {
        mode: '',
      },
      scrolling: {
        showScrollbar: ''
      }
    };
    component.dataSource = <any>{};

    component.ngOnInit();

    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.editing.mode).toEqual('cell');
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges()
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('onRowRemoved() should set isEnableDeleteButtonSource with false', () => {
    component.gridOptions.onRowRemoved(<any>{});
    const emit = [];
    component.isEnableDeleteButton$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(false);
  });

  it('deleteSelectedNode() should add selectedNode to nodesToBeDeleted and delete the selectedNode', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;
    const wbsNode: WbsNode = <any>{
      nodeName: 'Area 5',
      treeId: '',
      treeName: '',
    };
    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: <any>{
          getRowIndexByKey: (key: string) => 1,
          deleteRow: jasmine.createSpy('deleteRow'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([wbsNode]),
        },
      },
    };

    component.selectedItemKeys = ['1'];

    component.deleteSelectedNode();

    expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(1);
    expect(component.selectedItemKeys.length).toEqual(0);
    expect(component.nodesToBeDeleted).toEqual([wbsNode]);
  });

  it('should add the delete button to the beginning of the toolbar', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;

    component.dataSource = new DataSource({
      store: {
        type: 'array',
        key: 'id',
        data: [<any>{ sizes: '1', quantity: 10 }, <any>{ sizes: '1', quantity: 20 }, <any>{ sizes: '2', quantity: 10 }],
      },
    });
    fixture.detectChanges();

    const args = { toolbarOptions: { items: [{ name: 'deleteButton' }] } };

    component.gridOptions.onToolbarPreparing(args);
    fixture.detectChanges();

    expect(args.toolbarOptions.items[0]).toEqual(<any>{ location: 'before', template: 'editButtonsTemplate' });
  });
});
