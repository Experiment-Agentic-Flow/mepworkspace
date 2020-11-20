import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateTakeoffConfig, StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Currency } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import DataSource from 'devextreme/data/data_source';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;

  const estimateTakeoffStateServiceStub = <any>{
    get currency$() {
      return of();
    },
    get selectedEstimateId$() {
      return of();
    },
    get accessToken$() {
      return of('testToken');
    }
  };

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem'
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: estimateTakeoffStateServiceStub },
        { provide: EstimateTakeoffConfig, useFactory: () => config }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get the currency$ from EstimatesFacade and set the currencySymbol$', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const expectedCurrency = Currency.GBP;
    const expectedCurrencySymbol = '£';
    spyOnProperty(stateService, 'currency$').and.returnValue(of(expectedCurrency));
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currencySymbol$).toBeDefined();
    const emits = [];
    component.currencySymbol$.subscribe(data => {
      emits.push(data);
      console.log(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrencySymbol).toEqual(emits[0]);
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should use selectedEstimateId to create the custom store for the audit trail datagrid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('selectedEstimateId'));

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.auditTrail).toBeDefined();
    expect(component.auditTrail.key()).toEqual('id');
  });

  it('should set the accessToken and content type on the onBeforeSend method', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const options = { headers: {} };
    const result = component.onBeforeSend('', options, 'testToken');

    expect(result.headers['Authorization']).toEqual('testToken');
    expect(result.headers['Content-type']).toEqual('application/json');
  });

  it('should set  in  the url the parameter from data when the method is "DELETE "on the onBeforeSend method', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const url = 'deleterow/';
    const options = { url: url, method: 'DELETE', data: { key: '1' }, headers: {} };

    const result = component.onBeforeSend('', options, 'testToken');

    expect(result.headers['Authorization']).toEqual('testToken');
    expect(result.headers['Content-type']).toEqual('application/json');
    expect(result.url).toEqual('deleterow/1');
  });

  it('deleteSelectedRow () should  set  hidden delete button and reset selectedItemKeys', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const options: any = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `loadUrl`,
      deleteUrl: `delete`
    };

    component.auditTrail = new DataSource({
      store: AspNetData.createStore(options)
    });
    component.showDeleteButton = true;
    component.selectedItemKeys = ['1'];
    component.deleteSelectedRow();

    expect(component.selectedItemKeys.length).toEqual(0);
    expect(component.showDeleteButton).toBeFalsy();
  });

  it('onSelectionChanged() should  be show the delete button', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedItemKeys: any[] = [];
    selectedItemKeys.push({ key: '1' });

    const options: any = { selectedRowKeys: selectedItemKeys };
    component.onSelectionChanged(options);

    expect(component.showDeleteButton).toBeTruthy();
  });

  it('onRowRemoved() should call refresh()', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.takeoffAuditTrailGrid = <any>{ instance: { height: 0, scrolling: undefined, columnOption: () => {} } };
    component.takeoffAuditTrailGrid = {
      instance: {
        refresh() {}
      }
    };
    const refreshSpy = spyOn(component.takeoffAuditTrailGrid.instance, 'refresh').and.callFake(() => {});

    // Act
    component.onRowRemoved();

    // Assert
    expect(refreshSpy).toHaveBeenCalled();
  });

  it('should add the delete button to the beginning of the toolbar', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    const args = { toolbarOptions: { items: [{ name: 'deleteButton' }] } };
    component.onToolbarPreparing(args);
    expect(args.toolbarOptions.items[0]).toEqual(<any>{ location: 'before', template: 'deteleButtonTemplate' });
  });
});
