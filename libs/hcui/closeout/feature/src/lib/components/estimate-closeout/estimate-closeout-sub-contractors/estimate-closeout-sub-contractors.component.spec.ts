import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { Observable, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { EstimateCloseoutSubContractorsComponent } from './estimate-closeout-sub-contractors.component';

@Component({ template: '', selector: 'mep-subgrouplist' })
class SubgrouplistMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() subContractorGroups: SubContractorGroup[];
}

describe('EstimateCloseoutSubContractorsComponent', () => {
  const closeoutFacadeStub: CloseoutFacade = <any>{
    get subGroups$() {
      return of();
    },
    loadSubcontractors() {},
    unloadSubcontractors() {},
    get loadedSub$() {
      return of(true);
    },
  };

  const closeoutStateServiceStub: CloseoutStateService = <any>{
    get currency$() {
      return of();
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutSubContractorsComponent, SubgrouplistMockComponent],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => closeoutStateServiceStub },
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
    const expectedCurrencySymbol = '$';
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    const closeoutStateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(closeoutStateService, 'currency$').and.returnValue(of('USD'));

    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.currencySymbol$.subscribe((symbol) => emits.push(symbol));
    expect(emits[0]).toEqual('$');
  });

  it('should set subcontractor groups with what is coming from the state', () => {
    const expectedCurrencySymbol = '$';
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'subGroups$').and.returnValue(of([] as SubContractorGroup[]));

    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.subGroups$.subscribe((group) => emits.push(group));
    expect(emits[0]).toEqual([]);
  });

  it('should load subcontractors', () => {
    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacade, 'loadSubcontractors').and.callFake(() => {});

    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    fixture.detectChanges();

    expect(loadSpy).toHaveBeenCalled();
  });

  it('should not set subcontractors model with what is coming from the state when loadedSub is false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'loadedSub$').and.returnValue(of(false));

    fixture.detectChanges();

    expect(component.subcontractorGroups).toBeUndefined();
  });

  it('ngOnDestroy() should call unloadSubcontractors and set alive to false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const unloadSpy = spyOn(closeoutFacade, 'unloadSubcontractors');

    component.ngOnDestroy();

    expect(unloadSpy).toHaveBeenCalled();
    expect(component.alive).toBeFalsy();
  });
});
