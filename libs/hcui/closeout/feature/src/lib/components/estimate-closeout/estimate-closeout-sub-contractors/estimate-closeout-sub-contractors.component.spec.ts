import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CloseoutFacade, ContractPayloadModel, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, of } from 'rxjs';
import { EstimateCloseoutSubContractorsComponent } from './estimate-closeout-sub-contractors.component';
import { MockComponent, MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SubgrouplistComponent } from '../../subgrouplist/subgrouplist.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('EstimateCloseoutSubContractorsComponent', () => {
  let closeoutFacadeStub: CloseoutFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.sub$ = NEVER;
    closeoutFacadeStub.loadedSub$ = NEVER;
    spyOnAllFunctions(closeoutFacadeStub);

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.currency$ = NEVER;
    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutSubContractorsComponent, MockComponent(SubgrouplistComponent)],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should set currency symbol with what is coming from the state', () => {
    estimatesApi.currency$ = of('USD');
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.currencySymbol$.subscribe((symbol) => emits.push(symbol));
    expect(emits[0]).toEqual('$');
  });

  it('constructor should subscribe to sub$ and set subcontractorGroups', () => {
    closeoutFacadeStub.loadedSub$ = of(true);
    closeoutFacadeStub.sub$ = of({
      id: '1',
      estimateId: '12341',
      groups: [{ name: 'Group1' }] as SubContractorGroup[],
    } as ContractPayloadModel);
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;

    expect(component.subcontractorGroups).toEqual([{ name: 'Group1' }] as SubContractorGroup[]);
  });

  it('ngOnDestroy() should call unloadSubcontractors', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(closeoutFacadeStub.unloadSubcontractors).toHaveBeenCalled();
  });
});
