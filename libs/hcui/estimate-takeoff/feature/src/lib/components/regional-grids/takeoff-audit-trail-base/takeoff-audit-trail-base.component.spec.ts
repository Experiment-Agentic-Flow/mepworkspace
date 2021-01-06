import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import DataSource from 'devextreme/data/data_source';
import { of } from 'rxjs';
import { TakeoffAuditTrailBaseComponent } from './takeoff-audit-trail-base.component';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';

describe('TakeoffAuditTrailBaseComponent', () => {
  let component: TakeoffAuditTrailBaseComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailBaseComponent>;

  const estimatesFacadeStub = <any>{
    get currency$() {
      return of();
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAuditTrailBaseComponent],
      providers: [{ provide: EstimatesFacade, useFactory: () => estimatesFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should add the delete button to the beginning of the toolbar', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    const component = fixture.componentInstance;
    const args = { toolbarOptions: { items: [{ name: 'deleteButton' }] } };
    component.onToolbarPreparing(args);
    expect(args.toolbarOptions.items[0]).toEqual(<any>{ location: 'before', template: 'deleteButtonTemplate' });
  });

  it('deleteSelectedRow () should  hide the delete button and reset selectedItemKeys', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const options: any = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `loadUrl`,
      deleteUrl: `delete`
    };

    component.dataSource = new DataSource({
      store: AspNetData.createStore(options)
    });
    component.showDeleteButton = true;
    component.selectedItemKeys = ['1'];
    component.deleteSelectedRow();

    expect(component.selectedItemKeys.length).toEqual(0);
    expect(component.showDeleteButton).toBeFalsy();
  });

  it('onSelectionChanged() should show the delete button', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const selectedItemKeys: any[] = [];
    selectedItemKeys.push({ key: '1' });

    const options: any = { selectedRowKeys: selectedItemKeys };
    component.onSelectionChanged(options);

    expect(component.showDeleteButton).toBeTruthy();
  });

  it('onOptionChanged() should hide the delete button and reset selectedItemKeys on filter event', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    const component = fixture.componentInstance;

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
