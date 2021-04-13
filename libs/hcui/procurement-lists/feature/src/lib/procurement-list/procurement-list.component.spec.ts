import { ProcurementListGridComponent } from './../procurement-list-grid/procurement-list-grid.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ProcurementListComponent } from './procurement-list.component';
import { MockComponent } from 'ng-mocks';

describe('ProcurementListComponent', () => {
  let component: ProcurementListComponent;
  let fixture: ComponentFixture<ProcurementListComponent>;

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
      declarations: [ProcurementListComponent, MockComponent(ProcurementListGridComponent)],
      providers: [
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
});
