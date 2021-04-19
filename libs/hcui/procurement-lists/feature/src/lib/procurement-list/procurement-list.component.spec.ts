import { ProcurementListGridComponent } from './../procurement-list-grid/procurement-list-grid.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ProcurementListComponent } from './procurement-list.component';
import { MockComponent } from 'ng-mocks';
import { Component, Input } from '@angular/core';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ProcurementListComponent', () => {
  let component: ProcurementListComponent;
  let fixture: ComponentFixture<ProcurementListComponent>;
  let procurementListsFacadeStub: ProcurementListsFacade;

  @Component({ selector: 'mep-procurement-lists-panel', template: '' })
  class ProcurementListsPanelStub {
    @Input() isPanelOpen;
  }

  procurementListsFacadeStub = <any>{
    openSliderPanel() {},
    closeSliderPanel() {},
    get isPanelOpen$() {
      return EMPTY;
    },
  };

  const procurementListStateServiceStub: StateService = <any>{
    get currency$() {
      return of();
    },
    get selectedEstimateId$() {
      return of('test');
    },
    get accessToken$() {
      return of('testToken');
    },
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    loadItems() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProcurementListComponent, ProcurementListsPanelStub, MockComponent(ProcurementListGridComponent)],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProcurementListsFacade, useValue: procurementListsFacadeStub },
        { provide: StateService, useValue: procurementListStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementListComponent);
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

    expect(component.isAlive).toBeFalsy();
  });

  it('should call loadItems on ngOnInit() with specified filterOptions', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const estimateId = '12231-544324';
    const accessToken = '0000545452';
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(estimateId));
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of(accessToken));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const loadItemsSpy = spyOn(estimateLineItemService, 'loadItems');

    const fixture = TestBed.createComponent(ProcurementListComponent);
    fixture.detectChanges();

    expect(loadItemsSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      filterOptions: {
        estimateId: estimateId,
      },
    };
    expect(loadItemsSpy).toHaveBeenCalledWith(component.procurementListItems, accessToken, expectedRequestOptions);
  });

  it('openProcurementListsPanel() should open the purchase order side panel', () => {
    spyOn(procurementListsFacadeStub, 'openSliderPanel');
    component.openProcurementListsPanel();
    expect(procurementListsFacadeStub.openSliderPanel).toHaveBeenCalledTimes(1);
  });

  it('closeProcurementListsPanel() should close the purchase order side panel', () => {
    spyOn(procurementListsFacadeStub, 'closeSliderPanel');
    component.closeProcurementListsPanel();
    expect(procurementListsFacadeStub.closeSliderPanel).toHaveBeenCalledTimes(1);
  });

  it('should set the isPanelOpen$ with the object from procurementListsFacade', () => {
    const expectedIsPanelOpen = true;
    spyOnProperty(procurementListsFacadeStub, 'isPanelOpen$').and.returnValue(of(expectedIsPanelOpen));
    fixture = TestBed.createComponent(ProcurementListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    const result = [];
    component.isPanelOpen$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedIsPanelOpen);
  });
});
