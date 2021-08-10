import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { CloseoutComponent } from './closeout.component';
import { Store } from '@ngrx/store';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import {
  EquipmentPayloadModel,
  EquipmentViewModel,
  GeneralExpenseViewModel,
  GeneralExpensePayloadModel,
  LaborPayloadModel,
  SubContractorGroup,
  LaborRateType,
  LaborCrewItemModel,
  IndirectLaborCrewItemModel,
  LaborBlendedModel,
  FinalPricingPayloadModel,
} from '@hcworkspace/hcui/closeout/data-access';
import { Router, ActivatedRoute } from '@angular/router';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Directive, Input, Component } from '@angular/core';
import { of, Observable } from 'rxjs';
import * as _ from 'lodash';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { Currency } from '@hcworkspace/utils-common';
import { By } from '@angular/platform-browser';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockDirective } from 'ng-mocks';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]',
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}


@Component({ template: '', selector: 'mep-labor' })
class LaborMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  @Input() subSection: string;
  @Input() estimateVersion2: boolean;
}

@Component({ template: '', selector: 'mep-equipmenttab' })
class EquipmentMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  @Input() payloadModel: EquipmentPayloadModel;
}

@Component({ template: '', selector: 'mep-getab' })
class GetabMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: GeneralExpensePayloadModel;
  @Input() currency$: Observable<string>;
}

@Component({ template: '', selector: 'mep-subgrouplist' })
class SubgrouplistMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() subContractorGroups: SubContractorGroup[];
}

@Component({ template: '', selector: 'mep-finalmaster' })
class FinalmasterMockComponent {
  @Input() currencySymbol$: Observable<string>;
}

describe('CloseoutComponent', () => {
  let component: CloseoutComponent;
  let fixture: ComponentFixture<CloseoutComponent>;

  const storeStub = {
    select() {},
    pipe() {},
    dispatch() {},
  };
  const router: Router = <any>{ navigate() {}, getCurrentNavigation() {} };
  const closeoutFacade: CloseoutFacade = <any>{
    loadAllLaborTotals() {},
    loadEquipment() {},
    loadGeneralExpenses() {},
    loadSubContractors() {},
    loadFinalPricing() {},
    saveEquipment() {},
    saveGeneralExpense() {},
    saveLabor() {},
    DirectLaborTotalsShow() {},
    LaborLandingShow() {},
    resetFinalPricing() {},
    updateTotals() {},
    setCloseoutNavModel() {},
    unloadGeneralExpense() {},
    unloadEquipment(){},
    unloadSubcontractors() {},
    get loadedFinalPricing$() {
      return of();
    },
    get finalPricing$() {
      return of({ footerTax: 0 });
    },
    get equipment$() {
      return of();
    },
    get generalExpense$() {
      return of();
    },
    get labor$() {
      return of();
    },
    get closeoutNavModel$() {
      return of();
    },
    get breakdown$() {
      return of();
    },
    get subGroups$() {
      return of()
    }
  };

  const estimatesStub = <any>{
    get allEstimates$() {
      return of()
    },
    get currency$() {
      return of();
    },
  };

  const closeoutStateService = <any>{
    exportEstimate() { },
    isNewApplicationNavigationEnabled$: of(false)
  };

  const aptrinsicStub = <any>{
    aptrinsicTrack(e, o) {},

    CL_ChangeDirectLaborType: 'Closeout - Change Direct Labor Type',
    NewType: 'NewType',
    WasOldFilledIn: 'Was Old Filled In',
    IsNewFilledIn: 'Is New Filled In',

    CL_ChangeTax: 'Closeout - Change Tax',
    CL_ChangeOverhead: 'Closeout - Change Overhead',
    CL_ChangeMarkup: 'Closeout - Change Markup',
    CL_ChangeAdjustment: 'Closeout - Change Adjustment',

    Activity: 'Activity',
    Level: 'Level',
    IsChange: 'Is Change',
    Value: 'Value',

    CL_ChangeBurden: 'Closeout - Change Burden',
    CL_ChangeFringe: 'Closeout - Change Fringe',
    TableType: 'Table Type',
    AreBothPopulated: 'Are Both Populated',

    CL_ChangeCalcLaborName: 'Closeout - Change Calculated Labor Name',
    RowNum: 'Row #',
    NewName: 'New Name',
  };

  beforeEach(() => {
    const activatedRoute: ActivatedRoute = <any>{};

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [
        CloseoutComponent,
        LaborMockComponent,
        EquipmentMockComponent,
        GetabMockComponent,
        SubgrouplistMockComponent,
        FinalmasterMockComponent,
        RouterLinkTestDoubleDirective,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ActivatedRoute, useFactory: () => activatedRoute },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        { provide: Router, useFactory: () => router },
        { provide: EstimatesFacade, useFactory: () => estimatesStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: CloseoutStateService, useFactory: () => closeoutStateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call translate from transloco service on init', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should get finalPricingPayloadModel', () => {
    let model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;
    component.finalPricingPayloadModel = model;
    expect(component.finalPricingPayloadModel).toEqual(model);
  });

  it('should update equipmentState on ngOnInit', () => {
    let model = {} as EquipmentPayloadModel;
    spyOnProperty(closeoutFacade, 'equipment$').and.returnValue(of(model));
    component.equipmentState = null;
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.updatedEquipmentPayload).toEqual(_.cloneDeep(model));
    expect(component.equipmentState).toEqual(model);
  });

  it('should update expenseState on ngOnInit', () => {
    let model = {} as GeneralExpensePayloadModel;
    spyOnProperty(closeoutFacade, 'generalExpense$').and.returnValue(of(model));
    component.expenseState = null;
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.updatedGeneralExpensePayload).toEqual(_.cloneDeep(model));
    expect(component.expenseState).toEqual(model);
  });

  it('should update laborState on ngOnInit', () => {
    let model = {} as LaborPayloadModel;
    spyOnProperty(closeoutFacade, 'labor$').and.returnValue(of(model));
    component.laborState = null;
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.laborState).toEqual(_.cloneDeep(model));
  });

  it('should update finalPricingState on ngOnInit', () => {
    let model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;
    spyOnProperty(closeoutFacade, 'finalPricing$').and.returnValue(of(model));
    component.finalPricingState = null;
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.finalPricingPayloadModel).toEqual(_.cloneDeep(model));
    expect(component.finalPricingState).toEqual(model);
  });

  it('should not update finalPricingState without receiving data on ngOnInit', () => {
    spyOnProperty(closeoutFacade, 'finalPricing$').and.returnValue(of(undefined));
    component.finalPricingState = null;
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.finalPricingState).toBeNull();
  });

  it('should call showPanel on ngOnInit in subscribe of closeoutNavModel', () => {
    let model = { startTab: 'labor', subSection: null };
    spyOnProperty(closeoutFacade, 'closeoutNavModel$').and.returnValue(of(model));
    const showSpy = spyOn(component, 'showPanel');

    component.ngOnInit();
    fixture.detectChanges();

    expect(showSpy).toHaveBeenCalledWith(model.startTab, model.subSection);
  });

  it('should set new application navigation observable based on new application feature from state service', () => {
    const stateService = TestBed.inject(CloseoutStateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const emits = [];

    const fixture = TestBed.createComponent(CloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isNewApplicationNavigationEnabled$.subscribe((value) => {
      emits.push(value);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toEqual(true);
  });

  it('should save equipment', () => {
    class EquipmentPayloadModelMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }
    const equipmentPayloadModel = new EquipmentPayloadModelMock();
    spyOn(closeoutFacade, 'saveEquipment');
    component.onSaveEquipment(equipmentPayloadModel);
    expect(closeoutFacade.saveEquipment).toHaveBeenCalled();
  });

  it('should save general expense', () => {
    class GeneralExpensePayloadModelMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;
    }
    const generalExpensePayloadModel = new GeneralExpensePayloadModelMock();
    spyOn(closeoutFacade, 'saveGeneralExpense');
    component.onSaveGeneralExpense(generalExpensePayloadModel);
    expect(closeoutFacade.saveGeneralExpense).toHaveBeenCalled();
  });

  it('should save general labor', () => {
    class LaborPayloadModelMock implements LaborPayloadModel {
      id: string;
      estimateId: string;
      rateType: LaborRateType;
      crewItemList: LaborCrewItemModel[];
      indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
      blended: LaborBlendedModel;
      crewCostPerHour: number;
      directLaborTotalHours: number;
      directLaborCostTotal: number;
      indirectLaborCostTotal: number;
      indirectLaborHoursTotal: number;
      totalHours: number;
      laborCostTotal: number;
      directStarted: boolean;
      indirectStarted: boolean;
      breakdownStarted: boolean;
      factoredHours: number;
      totalCost: number;
    }

    var mock = new LaborPayloadModelMock();
    mock.rateType = LaborRateType.Blended;
    mock.blended = {
      cost: 0,
      burden: 0,
      fringe: 0,
      total: 0,
    };
    component.laborState = mock;

    const laborPayloadModel = new LaborPayloadModelMock();
    laborPayloadModel.rateType = LaborRateType.Blended;
    laborPayloadModel.blended = {
      cost: 0,
      burden: 1,
      fringe: 0,
      total: 0,
    };

    spyOn(closeoutFacade, 'saveLabor');
    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacade.saveLabor).toHaveBeenCalled();
  });

  it('should save general labor fringe', () => {
    class LaborPayloadModelMock implements LaborPayloadModel {
      id: string;
      estimateId: string;
      rateType: LaborRateType;
      crewItemList: LaborCrewItemModel[];
      indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
      blended: LaborBlendedModel;
      crewCostPerHour: number;
      directLaborTotalHours: number;
      directLaborCostTotal: number;
      indirectLaborCostTotal: number;
      indirectLaborHoursTotal: number;
      totalHours: number;
      laborCostTotal: number;
      directStarted: boolean;
      indirectStarted: boolean;
      breakdownStarted: boolean;
      factoredHours: number;
      totalCost: number;
    }

    var mock = new LaborPayloadModelMock();
    mock.rateType = LaborRateType.Blended;
    mock.blended = {
      cost: 0,
      burden: 0,
      fringe: 0,
      total: 0,
    };
    component.laborState = mock;

    const laborPayloadModel = new LaborPayloadModelMock();
    laborPayloadModel.rateType = LaborRateType.Blended;
    laborPayloadModel.blended = {
      cost: 0,
      burden: 0,
      fringe: 1,
      total: 0,
    };

    spyOn(closeoutFacade, 'saveLabor');
    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacade.saveLabor).toHaveBeenCalled();
  });

  it('should save general labor fringe crew list', () => {
    class LaborPayloadModelMock implements LaborPayloadModel {
      id: string;
      estimateId: string;
      rateType: LaborRateType;
      crewItemList: LaborCrewItemModel[];
      indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
      blended: LaborBlendedModel;
      crewCostPerHour: number;
      directLaborTotalHours: number;
      directLaborCostTotal: number;
      indirectLaborCostTotal: number;
      indirectLaborHoursTotal: number;
      totalHours: number;
      laborCostTotal: number;
      directStarted: boolean;
      indirectStarted: boolean;
      breakdownStarted: boolean;
      factoredHours: number;
      totalCost: number;
    }

    var mock = new LaborPayloadModelMock();
    mock.rateType = LaborRateType.Crew;
    mock.crewItemList = [
      {
        id: '',
        description: '',
        cost: 0,
        quantity: 0,
        burden: 0,
        fringe: 0,
        total: 0,
        delete: false,
      },
    ];

    component.laborState = mock;

    const laborPayloadModel = new LaborPayloadModelMock();
    laborPayloadModel.rateType = LaborRateType.Crew;
    laborPayloadModel.crewItemList = [
      {
        id: '',
        description: '',
        cost: 0,
        quantity: 0,
        burden: 0,
        fringe: 1,
        total: 0,
        delete: false,
      },
    ];

    spyOn(closeoutFacade, 'saveLabor');
    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacade.saveLabor).toHaveBeenCalled();
  });

  it('should save general labor description', () => {
    class LaborPayloadModelMock implements LaborPayloadModel {
      id: string;
      estimateId: string;
      rateType: LaborRateType;
      crewItemList: LaborCrewItemModel[];
      indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
      blended: LaborBlendedModel;
      crewCostPerHour: number;
      directLaborTotalHours: number;
      directLaborCostTotal: number;
      indirectLaborCostTotal: number;
      indirectLaborHoursTotal: number;
      totalHours: number;
      laborCostTotal: number;
      directStarted: boolean;
      indirectStarted: boolean;
      breakdownStarted: boolean;
      factoredHours: number;
      totalCost: number;
    }

    var mock = new LaborPayloadModelMock();
    mock.rateType = LaborRateType.Crew;
    mock.crewItemList = [
      {
        id: '',
        description: '',
        cost: 0,
        quantity: 0,
        burden: 0,
        fringe: 0,
        total: 0,
        delete: false,
      },
    ];

    component.laborState = mock;

    const laborPayloadModel = new LaborPayloadModelMock();
    laborPayloadModel.rateType = LaborRateType.Crew;
    laborPayloadModel.crewItemList = [
      {
        id: '',
        description: 'smokey',
        cost: 0,
        quantity: 0,
        burden: 0,
        fringe: 0,
        total: 0,
        delete: false,
      },
    ];

    spyOn(closeoutFacade, 'saveLabor');
    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacade.saveLabor).toHaveBeenCalled();
  });

  it('should save general labor calc burden', () => {
    class LaborPayloadModelMock implements LaborPayloadModel {
      id: string;
      estimateId: string;
      rateType: LaborRateType;
      crewItemList: LaborCrewItemModel[];
      indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
      blended: LaborBlendedModel;
      crewCostPerHour: number;
      directLaborTotalHours: number;
      directLaborCostTotal: number;
      indirectLaborCostTotal: number;
      indirectLaborHoursTotal: number;
      totalHours: number;
      laborCostTotal: number;
      directStarted: boolean;
      indirectStarted: boolean;
      breakdownStarted: boolean;
      factoredHours: number;
      totalCost: number;
    }

    var mock = new LaborPayloadModelMock();
    mock.rateType = LaborRateType.Crew;
    mock.crewItemList = [
      {
        id: '',
        description: '',
        cost: 0,
        quantity: 0,
        burden: 0,
        fringe: 0,
        total: 0,
        delete: false,
      },
    ];
    component.laborState = mock;

    const laborPayloadModel = new LaborPayloadModelMock();
    laborPayloadModel.rateType = LaborRateType.Crew;
    laborPayloadModel.crewItemList = [
      {
        id: '',
        description: '',
        cost: 0,
        quantity: 0,
        burden: 1,
        fringe: 0,
        total: 0,
        delete: false,
      },
    ];

    spyOn(closeoutFacade, 'saveLabor');
    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacade.saveLabor).toHaveBeenCalled();
  });

  it('should update footer nav for mep-crewrate', () => {
    const callingComponentMock = 'mep-crewrate';
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    //const saveSpy = spyOn(component, 'onUpdateFooterNav').and.callFake(() => { });
    // const spynavToLaborLanding = spyOn(component, 'navToLaborLanding');
    component.navToLaborLanding = false;
    const translationSpy = spyOn(translocoService, 'translate');

    component.onUpdateFooterNav(callingComponentMock);
    component.callingComponetRef = callingComponentMock;
    //expect(component.navToLaborLanding).toBeTruthy();
    expect(component.navToLaborLanding).toBeTruthy();
    expect(translationSpy).toHaveBeenCalledTimes(1);
    // expect(saveSpy).toHaveBeenCalled();
    // expect(saveSpy).toHaveBeenCalledWith(callingComponentMock);
  });

  it('should update footer nav for mep-indirectlabor', () => {
    const callingComponentMock = 'mep-indirectlabor';
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    //const saveSpy = spyOn(component, 'onUpdateFooterNav').and.callFake(() => { });
    // const spynavToLaborLanding = spyOn(component, 'navToLaborLanding')
    component.navToLaborLanding = false;
    const translationSpy = spyOn(translocoService, 'translate');

    component.onUpdateFooterNav(callingComponentMock);
    component.callingComponetRef = callingComponentMock;
    //expect(component.navToLaborLanding).toBeTruthy();
    expect(component.navToLaborLanding).toBeTruthy();
    expect(translationSpy).toHaveBeenCalledTimes(1);
    // expect(saveSpy).toHaveBeenCalled();
    // expect(saveSpy).toHaveBeenCalledWith(callingComponentMock);
  });

  it('should update footer nav for mep-breakmaster', () => {
    const callingComponentMock = 'mep-breakmaster';
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    //const saveSpy = spyOn(component, 'onUpdateFooterNav').and.callFake(() => { });
    //  const spynavToLaborLanding = spyOn(component, 'navToLaborLanding')
    component.navToLaborLanding = false;
    const translationSpy = spyOn(translocoService, 'translate');

    component.onUpdateFooterNav(callingComponentMock);
    component.callingComponetRef = callingComponentMock;
    //expect(component.navToLaborLanding).toBeTruthy();
    expect(component.navToLaborLanding).toBeTruthy();
    expect(translationSpy).toHaveBeenCalledTimes(1);
    // expect(saveSpy).toHaveBeenCalled();
    // expect(saveSpy).toHaveBeenCalledWith(callingComponentMock);
  });

  it('should showPanel when equipment passed', () => {
    const panel = 'equipment';
    //const spyshowLabor = spyOn(component, 'showLabor')
    const translocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, 'translate');

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();

    expect(component.showEquipment).toBeTruthy();
    expect(translateSpy).toHaveBeenCalled();
  });

  it('should showPanel when ge passed', () => {
    const panel = 'ge';
    // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showGE).toBeTruthy();
  });

  it('should showPanel when subContractors passed', () => {
    const panel = 'subContractors';
    // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showSubContractors).toBeTruthy();
  });

  it('should showPanel when final passed', () => {
    const panel = 'final';
    // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showFinal).toBeTruthy();
  });

  it('should showPanel when  labor passed', () => {
    const panel = 'labor';
    // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showLabor).toBeTruthy();
  });

  it('should set showLabor to true when labor passed and navToLaborLanding is true', () => {
    const panel = 'labor';
    component.navToLaborLanding = true;
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const laborSpy = spyOn(closeoutFacadeStub, 'LaborLandingShow');

    component.showNextPanel();
    fixture.detectChanges();
    expect(component.showLabor).toBeTruthy();
    expect(laborSpy).toHaveBeenCalledWith(true);
  });

  it('should showNextPanelNext when labor passed', () => {
    const panel = 'labor';
    component.selectedPanel = panel;

    const callingComponentMock = 'mep-crewrate';
    component.callingComponetRef = callingComponentMock;
    const translocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, 'translate');

    component.showNextPanel();

    expect(component.showLabor).toBeFalsy();
    expect(translateSpy).toHaveBeenCalled();
  });

  it('should showNextPanel when equipment passed', () => {
    const panel = 'equipment';
    component.selectedPanel = panel;
    component.showNextPanel();
    expect(component.showGE).toBeTruthy();
  });

  it('should not update showNextPanel when final passed', () => {
    let panel = 'equipment';
    component.selectedPanel = panel;
    component.showNextPanel();
    expect(component.showGE).toBeTruthy();
    panel = 'final';
    component.selectedPanel = panel;
    component.showNextPanel();
    //validates nothing changed
    expect(component.showGE).toBeTruthy();
  });

  it('should showNextPanel when ge passed', () => {
    const panel = 'ge';
    component.selectedPanel = panel;
    component.showNextPanel();
    fixture.detectChanges();

    expect(component.showSubContractors).toBeTruthy();
  });

  it('should showNextPanel when subContractors passed', () => {
    const panel = 'subContractors';
    component.selectedPanel = panel;

    component.showNextPanel();
    fixture.detectChanges();

    expect(component.showFinal).toBeTruthy();
  });

  it('should call aptrinsicHandleDataChange on onDataChange', () => {
    let aptrinsicSpy = spyOn(component, 'aptriniscHandleDataChange');
    component.onDataChange(null);

    expect(aptrinsicSpy).toHaveBeenCalledWith(null);
  });

  it('should call closeoutFacade.updateTotals on onDataChange', () => {
    let model = { id: '1', footerTax: 0, footerProjectTotal: undefined } as FinalPricingPayloadModel;
    component.finalPricingPayloadModel = model;

    let aptrinsicSpy = spyOn(component, 'aptriniscHandleDataChange');
    let totalsSpy = spyOn(closeoutFacade, 'updateTotals');
    component.onDataChange(null);

    expect(totalsSpy).toHaveBeenCalledWith(model);
  });

  it('should select element onFocusInAction', () => {
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  describe('aptriniscHandleDataChange', () => {
    it('should set changed to false if previousValue is 0', () => {
      let model = { id: '1', footerTax: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      let state = { id: '1', footerTax: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      let testObj = { previousValue: 0 };
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if previousValue is 1', () => {
      let model = { id: '1', footerTax: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      let state = { id: '1', footerTax: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      let testObj = { previousValue: 1 };
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should call footerOverhead if changed', () => {
      let model = { id: '1', footerOverhead: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      let state = { id: '1', footerOverhead: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      let testObj = { previousValue: 1 };
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should call footerMarkup if changed', () => {
      let model = { id: '1', footerMarkup: 0 } as FinalPricingPayloadModel;
      component.finalPricingPayloadModel = model;
      component.ngOnInit();

      let state = { id: '1', footerMarkup: 9 } as FinalPricingPayloadModel;
      component.finalPricingState = state;

      fixture.detectChanges();

      let testObj = { previousValue: 1 };
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.aptriniscHandleDataChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      //args[1]["Is Change"] should correspond to 'aptrinsic.IsChange'
      expect(args[1]['Is Change']).toBe(true);
    });
  });

  describe('handleEquipmentChange', () => {
    beforeEach(() => {
      let state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState = state;

      fixture.detectChanges();
    });

    it('should set changed to false if tax === 0 and key === tax', () => {
      let testObj = { equipmentList: [{ tax: 1, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if tax === 2 and key === tax', () => {
      let testObj = { equipmentList: [{ tax: 1, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].tax = 2;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if overhead === 0 and key === overhead', () => {
      let testObj = { equipmentList: [{ tax: 0, overhead: 1, markup: 0 }] } as EquipmentPayloadModel;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if overhead === 2 and key === overhead', () => {
      let testObj = { equipmentList: [{ tax: 0, overhead: 1, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].overhead = 2;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if markup === 0 and key === markup', () => {
      let testObj = { equipmentList: [{ tax: 0, overhead: 0, markup: 1 }] } as EquipmentPayloadModel;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if markup === 2 and key === markup', () => {
      let testObj = { equipmentList: [{ tax: 0, overhead: 0, markup: 1 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].markup = 2;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should not call aptrinsic if key === delete', () => {
      let testObj = { equipmentList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].delete = true;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      expect(aptrinsicSpy).not.toHaveBeenCalled();
    });

    it('should log any errors', () => {
      let errorText = 'error!';
      let testObj = { equipmentList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].delete = true;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      let iterateSpy = spyOn(component, 'iterate').and.throwError(errorText);
      let consoleSpy = spyOn(console, 'error');
      component.handleEquipmentChange(testObj);
      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicSpy).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });
  });

  describe('handleExpenseChange', () => {
    beforeEach(() => {
      let state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      component.expenseState = state;

      fixture.detectChanges();
    });

    it('should set changed to false if tax === 0 and key === tax', () => {
      let testObj = { generalExpenseList: [{ tax: 1, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleExpenseChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if tax === 2 and key === tax', () => {
      let testObj = { generalExpenseList: [{ tax: 1, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].tax = 2;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleExpenseChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if overhead === 0 and key === overhead', () => {
      let testObj = { generalExpenseList: [{ tax: 0, overhead: 1, markup: 0 }] } as GeneralExpensePayloadModel;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleExpenseChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if overhead === 2 and key === overhead', () => {
      let testObj = { generalExpenseList: [{ tax: 0, overhead: 1, markup: 0 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].overhead = 2;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleExpenseChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if markup === 0 and key === markup', () => {
      let testObj = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 1 }] } as GeneralExpensePayloadModel;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleExpenseChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if markup === 2 and key === markup', () => {
      let testObj = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 1 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].markup = 2;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleExpenseChange(testObj);
      let args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should not call aptrinsic if key === delete', () => {
      let testObj = {
        generalExpenseList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }],
      } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].delete = true;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleExpenseChange(testObj);
      expect(aptrinsicSpy).not.toHaveBeenCalled();
    });

    it('should log any errors', () => {
      let errorText = 'error!';
      let testObj = {
        generalExpenseList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }],
      } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].delete = true;
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      let iterateSpy = spyOn(component, 'iterate').and.throwError(errorText);
      let consoleSpy = spyOn(console, 'error');
      component.handleExpenseChange(testObj);
      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicSpy).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });
  });

  describe('aptrinsicHandleLaborChange', () => {
    it('should log any errors in aptrinsicHandleLaborChange', () => {
      const aptrinsicService: any = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = spyOn(aptrinsicService, 'aptrinsicTrack');

      const fixture = TestBed.createComponent(CloseoutComponent);
      const component = fixture.componentInstance;
      const iterateSpy = spyOn(component, 'iterate').and.throwError('error!');
      const consoleSpy = spyOn(console, 'error');
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(<any>{});

      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicSpy).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('bothPopulated should remain false if labor.blended.fringe !== 0', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      spyOnProperty(closeoutFacade, 'labor$').and.returnValue(
        of(<any>{
          blended: {
            cost: 0,
            burden: 0,
            fringe: 1,
            total: 0,
          },
        })
      );

      const aptrinsicService: any = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = spyOn(aptrinsicService, 'aptrinsicTrack');
      const testObj = <any>{ blended: { burden: 1, fringe: 0 }, rateType: 1, fringe: true };

      const fixture = TestBed.createComponent(CloseoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(testObj);

      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);

      expect(component.key).toEqual('fringe');
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Are Both Populated']).toBe(false);
    });

    it('bothPopulated should remain false if labor.crewItemList[this.index].fringe !== 0', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      spyOnProperty(closeoutFacade, 'labor$').and.returnValue(
        of(<any>{
          blended: {
            cost: 0,
            burden: 0,
            fringe: 1,
            total: 0,
          },
          crewItemList: [{ burden: 1, fringe: 1 }],
        })
      );

      const aptrinsicService: any = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = spyOn(aptrinsicService, 'aptrinsicTrack');

      const testObj = <any>{ crewItemList: [{ burden: 1, fringe: 0 }], rateType: 0, fringe: true, 0: true };

      const fixture = TestBed.createComponent(CloseoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(testObj);

      const args = aptrinsicService.aptrinsicTrack.calls.argsFor(0);

      expect(component.key).toEqual('fringe');
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Are Both Populated']).toBe(false);
    });
  });

  it('should get the currency$ from EstimatesFacade and set the belonging currencySymbol$', () => {
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const expectedCurrency = Currency.GBP;
    const expectedCurrencySymbol = '£';
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));

    const fixture = TestBed.createComponent(CloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    //verify currency value from facade
    expect(component.currency$).toBeDefined();
    const emits = [];
    component.currency$.subscribe((data) => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrency).toEqual(emits[0]);

    //verify currency symbol value
    expect(component.currencySymbol$).toBeDefined();
    const emitsSymbol = [];
    component.currencySymbol$.subscribe((data) => {
      emitsSymbol.push(data);
    });

    expect(emitsSymbol.length).toBe(1);
    expect(expectedCurrencySymbol).toEqual(emitsSymbol[0]);
  });

  it('ngOnDestroy() should set alive to false and call methods', () => {
    // Arrange
    const fixture = TestBed.createComponent(CloseoutComponent);
    const component = fixture.componentInstance;
    component.alive = true;
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const resetSpy = spyOn(closeoutFacadeStub, 'resetFinalPricing');
    const setSpy = spyOn(closeoutFacadeStub, 'setCloseoutNavModel');
    const unloadGeneralExpensesSpy = spyOn(closeoutFacadeStub, 'unloadGeneralExpense');
    const unloadEquipment = spyOn(closeoutFacadeStub, 'unloadEquipment');
    const unloadSubcontractors = spyOn(closeoutFacadeStub, 'unloadSubcontractors');

    // Act
    component.ngOnDestroy();
    fixture.detectChanges();

    // Assert
    expect(resetSpy).toHaveBeenCalled();
    expect(setSpy).toHaveBeenCalled();
    expect(unloadGeneralExpensesSpy).toHaveBeenCalled();
    expect(unloadEquipment).toHaveBeenCalled();
    expect(unloadSubcontractors).toHaveBeenCalled();
    expect(component.alive).toEqual(false);
  });

  describe('export estimate button ', () => {
    it('should appear on finalPricing page ', () => {
      const closeoutFacade = TestBed.inject(CloseoutFacade);

      const model = { startTab: 'final', subSection: null };
      spyOnProperty(closeoutFacade, 'closeoutNavModel$').and.returnValue(of(model));

      const fixture = TestBed.createComponent(CloseoutComponent);

      fixture.detectChanges();
      const exportButton = fixture.debugElement.query(By.css('#exportButton')).nativeElement;

      expect(exportButton).not.toBeNull();
    });

    it('should not exist on other pages than finalPricing', () => {
      const closeoutFacade = TestBed.inject(CloseoutFacade);

      const model = { startTab: 'labor', subSection: null };
      spyOnProperty(closeoutFacade, 'closeoutNavModel$').and.returnValue(of(model));

      const fixture = TestBed.createComponent(CloseoutComponent);

      fixture.detectChanges();
      const exportButton = fixture.debugElement.query(By.css('#exportButton'));

      expect(exportButton).toBeNull();
    });

    it('exportEstimate method from CloseoutStateService service should be called on exportButton button click', () => {
      const closeoutFacade = TestBed.inject(CloseoutFacade);
      const model = { startTab: 'final', subSection: null };
      spyOnProperty(closeoutFacade, 'closeoutNavModel$').and.returnValue(of(model));

      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      const spyOnExportEstimate = spyOn(closeoutStateService, 'exportEstimate');

      const fixture = TestBed.createComponent(CloseoutComponent);
      fixture.detectChanges();

      const exportButton = fixture.debugElement.query(By.css('#exportButton')).nativeElement;
      exportButton.click();

      expect(exportButton).not.toBeNull();
      expect(spyOnExportEstimate).toHaveBeenCalled();
    });
  });
});
