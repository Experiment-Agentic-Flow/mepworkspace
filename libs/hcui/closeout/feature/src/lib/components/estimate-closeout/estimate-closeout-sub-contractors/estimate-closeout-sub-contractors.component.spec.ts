import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, Observable, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { EstimateCloseoutSubContractorsComponent } from './estimate-closeout-sub-contractors.component';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

@Component({ template: '', selector: 'mep-subgrouplist' })
class SubgrouplistMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() subContractorGroups: SubContractorGroup[];
}

describe('EstimateCloseoutSubContractorsComponent', () => {
  let closeoutFacadeStub: CloseoutFacade;
  let closeoutStateServiceStub: CloseoutStateService;

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.subGroups$ = NEVER;
    closeoutFacadeStub.loadedSub$ = NEVER;
    spyOnAllFunctions(closeoutFacadeStub);

    closeoutStateServiceStub = MockService(CloseoutStateService);
    closeoutStateServiceStub.currency$ = NEVER;
    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutSubContractorsComponent, SubgrouplistMockComponent],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: CloseoutStateService, useValue: closeoutStateServiceStub },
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
    closeoutStateServiceStub.currency$ = of('USD');
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.currencySymbol$.subscribe((symbol) => emits.push(symbol));
    expect(emits[0]).toEqual('$');
  });

  it('should set subcontractor groups with what is coming from the state', () => {
    closeoutFacadeStub.loadedSub$ = of(true);
    closeoutFacadeStub.subGroups$ = of([] as SubContractorGroup[]);
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.subGroups$.subscribe((group) => emits.push(group));
    expect(emits[0]).toEqual([]);
  });

  it('should load subcontractors', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    fixture.detectChanges();

    expect(closeoutFacadeStub.loadSubcontractors).toHaveBeenCalled();
  });

  it('should not set subcontractors model with what is coming from the state when loadedSub is false', () => {
    closeoutFacadeStub.loadedSub$ = of(false);
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.subcontractorGroups).toBeUndefined();
  });

  it('ngOnDestroy() should call unloadSubcontractors and set alive to false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(closeoutFacadeStub.unloadSubcontractors).toHaveBeenCalled();
    expect(component.alive).toBeFalsy();
  });
});
