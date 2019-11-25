import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { CloseoutComponent } from './closeout.component';
import { Store } from '@ngrx/store';
import { CloseoutFacade, EquipmentPayloadModel, GeneralExpensePayloadModel, LaborPayloadModel, EstimatesFacade, Currency, SubContractorGroup } from '@hcworkspace/persist';
import { ActivatedRoute } from '@angular/router';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Router } from '@angular/router';
import { Directive, Input, Component } from '@angular/core';
import { of, Observable } from 'rxjs';
import * as helper from '@angular/common';
import { TranslocoService } from '@ngneat/transloco';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}

 @Component({ template: '', selector: 'mep-labor' })
  class LaborMockComponent {
    @Input() currencySymbol$: Observable<string>;
  }

  @Component({ template: '', selector: 'mep-equipmenttab' })
  class EquipmentMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() updatedEquipmentPayload: EquipmentPayloadModel;
  }

  @Component({ template: '', selector: 'mep-getab' })
  class GetabMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() updatedGeneralExpensePayload: GeneralExpensePayloadModel;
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
    dispatch() {}
  }
  const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };
  const closeoutFacade: CloseoutFacade = <any>{
    loadAllLaborTotals() { },
    loadEquipment() { },
    loadGeneralExpenses() { },
    loadSubContractors() { },
    loadFinalPricing() { },
    saveEquipment() { },
    saveGeneralExpense() { },
    saveLabor() { },
    DirectLaborTotalsShow() { },
    LaborLandingShow () {},
    get laborTotals() { return; },
    get equipment() { return; },
    get generalExpenses() { return; },
    get subContractors() { return; },
    get laborfinalPricingTotals() { return; },
    get loadedFinalPricing$() { return of(); },
    get finalPricing$() { return of({footerTax:0}); },
    get equipment$() { return of(); },
    get generalExpense$() { return of(); }
  }

  const estimatesStub = <any>{
    get currency$() {
      return of();
    }
  }

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    getActiveLang() {},
    langChanges$: of()
  }

  beforeEach(async(() => {
    const activatedRoute: ActivatedRoute = <any>{};

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [
        CloseoutComponent,
        LaborMockComponent,
        EquipmentMockComponent,
        GetabMockComponent,
        SubgrouplistMockComponent,
        FinalmasterMockComponent,
        RouterLinkTestDoubleDirective
      ],
      providers: [
        { provide: ActivatedRoute, useFactory: () => activatedRoute },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        { provide: Router, useFactory: () => router },
        { provide: EstimatesFacade, useFactory: () => estimatesStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
      .compileComponents();
    }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save equipment', () => {
    class EquipmentPayloadModelMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: import("../../../../../persist/src").EquipmentViewModel[];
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
      id: string; estimateId: string;
      generalExpenseList: import("../../../../../persist/src").GeneralExpenseViewModel[];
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
      id: string; estimateId: string;
      rateType: import("../../../../../persist/src").LaborRateType;
      crewItemList: import("../../../../../persist/src").LaborCrewItemModel[];
      indirectLaborCrewItemList: import("../../../../../persist/src").IndirectLaborCrewItemModel[];
      blended: import("../../../../../persist/src").LaborBlendedModel;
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
    const laborPayloadModel = new LaborPayloadModelMock();
    spyOn(closeoutFacade, 'saveLabor');
    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacade.saveLabor).toHaveBeenCalled();
  });

  it('should update footer nav for mep-crewrate', () => {
    const callingComponentMock = 'mep-crewrate';
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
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
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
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
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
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

    const panel = 'equipment'
    //const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showEquipment).toBeTruthy();

  });

  it('should showPanel when equipment passed', () => {

    const panel = 'ge'
   // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showGE).toBeTruthy();

  });

  it('should showPanel when subContractors passed', () => {

    const panel = 'subContractors'
   // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showSubContractors).toBeTruthy();

  });

  it('should showPanel when final passed', () => {

    const panel = 'final'
   // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showFinal).toBeTruthy();

  });

  it('should showPanel when  labor passed', () => {

    const panel = 'labor'
   // const spyshowLabor = spyOn(component, 'showLabor')

    component.showPanel(panel);
    component.selectedPanel = panel;
    fixture.detectChanges();
    expect(component.showLabor).toBeTruthy();

  });

  // it('should showPreviousPanel when labor passed', () => {

  //   const panel = 'labor'
  //   component.selectedPanel = panel;

  //   const callingComponentMock = 'mep-crewrate';
  //   component.callingComponetRef = callingComponentMock;
  //   const spyshowLabor = spyOn(component, 'showLabor')

  //   component.showPreviousPanel();


  //   expect(spyshowLabor).toBeTruthy();

  // });


  // it('should showPreviousPanel when equipment passed', () => {

  //   const panel = 'equipment'
  //   component.selectedPanel = panel;
  //   const spyshowLabor = spyOn(component, 'showLabor')

  //   component.showPreviousPanel();


  //   expect(spyshowLabor).toBeTruthy();

  // });


  // it('should showPreviousPanel when ge passed', () => {

  //   const panel = 'ge'
  //    component.selectedPanel = panel;
  //   const spyshowLabor = spyOn(component, 'showLabor')

  //   component.showPreviousPanel();


  //   expect(spyshowLabor).toBeTruthy();

  // });


  // it('should showPreviousPanel when subContractors passed', () => {

  //   const panel = 'subContractors'
  //   component.selectedPanel = panel;
  //   const spyshowLabor = spyOn(component, 'showLabor')

  //   component.showPreviousPanel();


  //   expect(spyshowLabor).toBeTruthy();

  // });

  // it('should showPreviousPanel when final passed', () => {

  //   const panel = 'final'
  //   component.selectedPanel = panel;
  //   const spyshowLabor = spyOn(component, 'showLabor')

  //   component.showPreviousPanel();


  //   expect(spyshowLabor).toBeTruthy();

  // });



  it('should showNextPanelNext when labor passed', () => {

    const panel = 'labor'
    component.selectedPanel = panel;

    const callingComponentMock = 'mep-crewrate';
    component.callingComponetRef = callingComponentMock;
  //  const spyshowLabor = spyOn(component, 'showLabor')

    component.showNextPanel();
    expect(component.showLabor).toBeFalsy();

  });


  it('should showNextPanel when equipment passed', () => {

    const panel = 'equipment'
    component.selectedPanel = panel;
   // const spyshowLabor = spyOn(component, 'showLabor')

    component.showNextPanel();
    expect(component.showGE).toBeTruthy();

  });


  it('should showNextPanel when ge passed', () => {

    const panel = 'ge'
     component.selectedPanel = panel;
  //  const spyshowLabor = spyOn(component, 'showLabor')

    component.showNextPanel();
    fixture.detectChanges();

    expect(component.showSubContractors).toBeTruthy();

  });


  it('should showNextPanel when subContractors passed', () => {

    const panel = 'subContractors'
    component.selectedPanel = panel;
  //  const spyshowLabor = spyOn(component, 'showLabor')

    component.showNextPanel();
    fixture.detectChanges();

    expect(component.showFinal).toBeTruthy();

  });

//   it('should showNextPanel when final passed', () => {

//     const panel = 'final'
//     component.selectedPanel = panel;
//  //   const spyshowLabor = spyOn(component, 'showLabor')

//     component.showNextPanel();
//     fixture.detectChanges();

//     expect(component.showLabor).toBeTruthy();

//   });

  it('should get the currency$ from EstimatesFacade and set the belonging currencySymbol$', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const expectedCurrency = Currency.GBP;
    const expectedCurrencySymbol = '£';
    const getCurrentSymbolSpy = jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));
    spyOnProperty(helper, 'getCurrencySymbol').and.returnValue(getCurrentSymbolSpy);

    const fixture = TestBed.createComponent(CloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    //verify currency value from facade
    expect(component.currency$).toBeDefined();
    const emits = [];
    component.currency$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrency).toEqual(emits[0]);

    //verify currency symbol value
    expect(component.currencySymbol$).toBeDefined();
    const emitsSymbol = [];
    component.currencySymbol$.subscribe(data => {
      emitsSymbol.push(data);
    });

    expect(emitsSymbol.length).toBe(1);
    expect(expectedCurrencySymbol).toEqual(emitsSymbol[0]);
    expect(helper.getCurrencySymbol).toHaveBeenCalled();
  });
});
