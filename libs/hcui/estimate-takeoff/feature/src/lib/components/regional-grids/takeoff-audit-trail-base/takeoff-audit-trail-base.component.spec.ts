import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import DataSource from 'devextreme/data/data_source';
import { of } from 'rxjs';
import { TakeoffAuditTrailBaseComponent } from './takeoff-audit-trail-base.component';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

describe('TakeoffAuditTrailBaseComponent', () => {
  let component: TakeoffAuditTrailBaseComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailBaseComponent>;

  const estimatesFacadeStub = <any>{
    get currency$() {
      return of();
    }
  };

  const dataGridConfigFactoryStub = <any>{
    getGridConfig() {
      return {
        columnDefinitions: []
      };
    }
  };

  const toastServiceStub: ToastService = <any>{
    createToast(): any {}
  };


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailBaseComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    component = fixture.componentInstance;
    component.gridConfig = dataGridConfigFactoryStub;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should add the delete button to the beginning of the toolbar', () => {
    const args = { toolbarOptions: { items: [{ name: 'deleteButton' }] } };
    component.onToolbarPreparing(args);
    fixture.detectChanges();

    expect(args.toolbarOptions.items[0]).toEqual(<any>{ location: 'before', template: 'deleteButtonTemplate' });
  });

  it('deleteSelectedRow () should  hide the delete button and reset selectedItemKeys', () => {
    const options: any = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `loadUrl`,
      deleteUrl: `delete`
    };

    component.takeoffAuditTrailGrid.instance = <any> {
        getRowIndexByKey: (key: string) => 1,
        deleteRow: jasmine.createSpy('deleteRow')
    }

    component.dataSource = new DataSource({
      store: AspNetData.createStore(options)
    });
    component.showDeleteButton = true;
    component.selectedItemKeys = ['1'];
    fixture.detectChanges();

    component.deleteSelectedRow();

    expect(component.takeoffAuditTrailGrid.instance.deleteRow).toHaveBeenCalledWith(1);
    expect(component.selectedItemKeys.length).toEqual(0);
  });

  it('onRowRemoved() should create the success toast and hide the delete button', () => {
    const e = <any>{
      data: <any>{
        itemDescription: "Item Description"
      }
    };

    const createToastSpy = spyOn(toastServiceStub, 'createToast');
    component.showDeleteButton = true;

    fixture.detectChanges()

    component.onRowRemoved(e);

    expect(createToastSpy).toHaveBeenCalledTimes(1);
    expect(component.showDeleteButton).toBeFalsy();
  });

  it('onSelectionChanged() should show the delete button', () => {
    fixture.detectChanges();
    const selectedItemKeys: any[] = [];
    selectedItemKeys.push({ key: '1' });

    const options: any = { selectedRowKeys: selectedItemKeys };
    component.onSelectionChanged(options);

    expect(component.showDeleteButton).toBeTruthy();
  });

  it('onOptionChanged() should hide the delete button and reset selectedItemKeys on filter event', () => {
    fixture.detectChanges();

    const selectedItemKeys: any[] = [];
    selectedItemKeys.push({ key: '1' });

    const event: any = {
      fullName: 'columns[2].filterValue',
      component: {
        deselectRows: keys => {},
        getSelectedRowKeys: () => {
          return selectedItemKeys;
        }
      }
    };

    fixture.whenStable().then(() => {
      spyOn(event.component, 'deselectRows');
      component.onOptionChanged(event);
      expect(component.showDeleteButton).toBe(false);
      expect(component.selectedItemKeys.length).toEqual(0);
      expect(event.deselectRows).toHaveBeenCalledWith(event.selectedItemKeys);
    });
  });
});
