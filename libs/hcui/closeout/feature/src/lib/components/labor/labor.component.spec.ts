import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LaborComponent } from './labor.component';
import { BlendedrateComponent } from '../blendedrate/blendedrate.component';
import { MockComponent } from 'ng-mocks';
import { CloseoutFacade, LaborSection } from '@hcworkspace/hcui/closeout/data-access';
import { LaborPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { of, Observable } from 'rxjs';
import { BreakmasterComponent } from '../breakmaster/breakmaster.component';
import { Component, Input } from '@angular/core';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Router } from '@angular/router';

describe('LaborComponent', () => {
  let component: LaborComponent;
  let fixture: ComponentFixture<LaborComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  const dummyPayload: LaborPayloadModel = {
    id: 'a',
    estimateId: '',
    rateType: 0,
    crewItemList: [],
    indirectLaborCrewItemList: [],
    blended: { cost: 0, fringe: 0, burden: 0, total: 0 },
    crewCostPerHour: 0,
    directLaborTotalHours: 0,
    directLaborCostTotal: 0,
    indirectLaborCostTotal: 0,
    indirectLaborHoursTotal: 0,

    totalHours: 0,
    laborCostTotal: 0,
    directStarted: false,
    indirectStarted: false,
    breakdownStarted: false,
  };

  @Component({ template: '', selector: 'mep-directlabor' })
  class DirectLaborMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() currency$: Observable<string>;
  }

  @Component({ template: '', selector: 'mep-indirectlabor' })
  class IndirectLaborMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() payloadModel: any;
  }

  const dummyBoolean = true;

  closeoutFacadeStub = <any>{
    labor$: of(dummyPayload),
    LaborLandingShow(x: boolean) {},
    onShowLaborLanding: of(dummyBoolean),
    onShowDirectLaborTotals: of(dummyBoolean),
    DirectLaborTotalsShow(x: boolean) {},
    sectionStarted(x: any) {},
    sectionStartedUsingLineItemData(x: any) {},
  };

  const featureToggleData: any = {
    TruEst_UKLicense: true,
    TruEst_SwissLicense: false,
  };

  const stateServiceStub = {
    get featureFlagData$() {
      return of(featureToggleData);
    },
  };

  const dummyEstimate = <any>{
    version: 1,
  };

  let estimateFacadeStub: HcuiEstimatesFacade;
  estimateFacadeStub = <any>{
    selectedEstimate$: of(dummyEstimate),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [
        LaborComponent,
        DirectLaborMockComponent,
        IndirectLaborMockComponent,
        MockComponent(BlendedrateComponent),
        MockComponent(BreakmasterComponent),
      ],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => stateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
        provideTranslocoLocale(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should correctly set section visibility on setVisibility', () => {
    component.setVisibility('mep-crewrate');

    expect(component.crewRateVisible).toBeTruthy();
    expect(component.indirectLaborVisible).toBeFalsy();
    expect(component.breakMasterVisible).toBeFalsy();
    expect(component.returnToLaborVisible).toBeTruthy();

    component.setVisibility('mep-indirectlabor');

    expect(component.indirectLaborVisible).toBeTruthy();
    expect(component.crewRateVisible).toBeFalsy();
    expect(component.breakMasterVisible).toBeFalsy();
    expect(component.returnToLaborVisible).toBeTruthy();

    component.setVisibility('mep-breakmaster');

    expect(component.breakMasterVisible).toBeTruthy();
    expect(component.indirectLaborVisible).toBeFalsy();
    expect(component.crewRateVisible).toBeFalsy();
    expect(component.returnToLaborVisible).toBeTruthy();

    component.setVisibility('mep-labor');

    expect(component.breakMasterVisible).toBeFalsy();
    expect(component.breakdownLaborMenuVisible).toBeTruthy();

    expect(component.indirectLaborVisible).toBeFalsy();
    expect(component.indirectLaborMenuVisible).toBeTruthy();

    expect(component.crewRateVisible).toBeFalsy();
    expect(component.directLaborMenuVisible).toBeTruthy();

    expect(component.returnToLaborVisible).toBeFalsy();
  });

  it('should call sectionStarted from closeoutFacade on setVisibility for v1 estimates', () => {
    const fixture = TestBed.createComponent(LaborComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const closeoutFacade = TestBed.inject(CloseoutFacade);

    const estimateId = '123';
    component.estimateId = estimateId;
    component.estimateVersion2 = false;

    spyOn(closeoutFacade, 'sectionStarted');

    component.setVisibility('mep-crewrate');
    expect(closeoutFacade.sectionStarted).toHaveBeenCalledWith(LaborSection.Direct);

    component.setVisibility('mep-indirectlabor');
    expect(closeoutFacade.sectionStarted).toHaveBeenCalledWith(LaborSection.Indirect);

    component.setVisibility('mep-breakmaster');
    expect(closeoutFacade.sectionStarted).toHaveBeenCalledWith(LaborSection.Breakdown);
  });

  it('should call sectionStartedUsingLineItemData from closeoutFacade on setVisibility for v2 estimates', () => {
    const fixture = TestBed.createComponent(LaborComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const closeoutFacade = TestBed.inject(CloseoutFacade);

    const estimateId = '123';
    component.estimateId = estimateId;
    component.estimateVersion2 = true;

    spyOn(closeoutFacade, 'sectionStartedUsingLineItemData');

    component.setVisibility('mep-crewrate');
    expect(closeoutFacade.sectionStartedUsingLineItemData).toHaveBeenCalledWith(LaborSection.Direct, estimateId);

    component.setVisibility('mep-indirectlabor');
    expect(closeoutFacade.sectionStartedUsingLineItemData).toHaveBeenCalledWith(LaborSection.Indirect, estimateId);

    component.setVisibility('mep-breakmaster');
    expect(closeoutFacade.sectionStartedUsingLineItemData).toHaveBeenCalledWith(LaborSection.Breakdown, estimateId);
  });

  describe('setVisibility() should be called correctly based on subSection', () => {
    it('subSection is DirectLabor', () => {
      // Arrange
      component.subSection = 'DirectLabor';
      const setSpy = spyOn(component, 'setVisibility').and.callFake(() => {});
      const checkSpy = spyOn(component, 'checkShowIndirectLaborTotals').and.callFake(() => {});

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(setSpy).toHaveBeenCalledWith('mep-crewrate');
      expect(checkSpy).toHaveBeenCalled();
    });

    it('subSection is BreakdownFactoring', () => {
      // Arrange
      component.subSection = 'BreakdownFactoring';
      const setSpy = spyOn(component, 'setVisibility').and.callFake(() => {});
      const checkSpy = spyOn(component, 'checkShowIndirectLaborTotals').and.callFake(() => {});

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(setSpy).toHaveBeenCalledWith('mep-breakmaster');
      expect(checkSpy).toHaveBeenCalled();
    });

    it('subSection is IndirectLabor', () => {
      // Arrange
      component.subSection = 'IndirectLabor';
      const setSpy = spyOn(component, 'setVisibility').and.callFake(() => {});
      const checkSpy = spyOn(component, 'checkShowIndirectLaborTotals').and.callFake(() => {});

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(setSpy).toHaveBeenCalledWith('mep-indirectlabor');
      expect(checkSpy).toHaveBeenCalled();
    });
  });

  it('onUpdateFooterNav() should emit', () => {
    const emitSpy = spyOn(component.updateFooterNav, 'emit');
    component.onUpdateFooterNav(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onSaveLabor() should emit', () => {
    const emitSpy = spyOn(component.saveLabor, 'emit');
    component.onSaveLabor(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  describe('indirectLabourGridPaddingColumns_Css() getter should return', () => {
    it('col value for UK', () => {
      component.isUKLicense = true;
      component.isCHLicense = false;
      const result = component.indirectLabourGridPaddingColumns_Css;
      expect(result).toEqual('col-2');
    });
    it('col value for CH', () => {
      component.isUKLicense = false;
      component.isCHLicense = true;
      const result = component.indirectLabourGridPaddingColumns_Css;
      expect(result).toEqual('col-1');
    });
    it('default value', () => {
      component.isUKLicense = false;
      component.isCHLicense = false;
      const result = component.indirectLabourGridPaddingColumns_Css;
      expect(result).toBeNull();
    });
  });

  describe('indirectLabourGridMainContent_Css() getter should return', () => {
    it('col value for UK', () => {
      component.isUKLicense = true;
      component.isCHLicense = false;
      const result = component.indirectLabourGridMainContent_Css;
      expect(result).toEqual('col-8');
    });
    it('col value for CH', () => {
      component.isUKLicense = false;
      component.isCHLicense = true;
      const result = component.indirectLabourGridMainContent_Css;
      expect(result).toEqual('col-10');
    });
    it('default value', () => {
      component.isUKLicense = false;
      component.isCHLicense = false;
      const result = component.indirectLabourGridMainContent_Css;
      expect(result).toEqual('col-12');
    });
  });

  describe('Labor section buttons', () => {
    [
      { buttonId: '#crewRateBtn', component: 'mep-crewrate' },
      { buttonId: '#breakBtn', component: 'mep-breakmaster' },
      { buttonId: '#btnIndirectLaborStart', component: 'mep-indirectlabor' },
    ].forEach((testCase: any) => {
      it(`should render ${testCase.component} component when Start/Review button is pressed`, () => {
        const fixture = TestBed.createComponent(LaborComponent);
        const component = fixture.componentInstance;
        const setSpy = spyOn(component, 'setVisibility').and.callFake(() => {});

        fixture.detectChanges();

        const button = fixture.debugElement.query(By.css(testCase.buttonId)).nativeElement;
        expect(button).toBeDefined();

        button.click();

        expect(setSpy).toHaveBeenCalledWith(testCase.component);
      });
    });

    [
      { directStarted: true, expected: 'closeout.laborTab.review' },
      { directStarted: false, expected: 'start' },
    ].forEach((testCase: any) => {
      it('should have Start/Review key on Direct Labor section ', () => {
        const fixture = TestBed.createComponent(LaborComponent);
        const component = fixture.componentInstance;
        component.laborAsync = of(<any>{ directStarted: testCase.directStarted });

        fixture.detectChanges();

        const crewRateButton = fixture.debugElement.query(By.css('#crewRateBtn')).nativeElement;

        expect(crewRateButton).toBeDefined();
        expect(crewRateButton.innerText).toEqual(testCase.expected);
      });
    });

    [
      { breakdownStarted: true, expected: 'closeout.laborTab.review' },
      { breakdownStarted: false, expected: 'start' },
    ].forEach((testCase: any) => {
      it('should have Start/Review key on Breakdown Factoring section ', () => {
        const fixture = TestBed.createComponent(LaborComponent);
        const component = fixture.componentInstance;
        component.laborAsync = of(<any>{ breakdownStarted: testCase.breakdownStarted });

        fixture.detectChanges();

        const breakButton = fixture.debugElement.query(By.css('#breakBtn')).nativeElement;

        expect(breakButton).toBeDefined();
        expect(breakButton.innerText).toEqual(testCase.expected);
      });
    });

    [
      { indirectStarted: true, expected: 'closeout.laborTab.review' },
      { indirectStarted: false, expected: 'start' },
    ].forEach((testCase: any) => {
      it('should have Start/Review key on Indirect Labor section ', () => {
        const fixture = TestBed.createComponent(LaborComponent);
        const component = fixture.componentInstance;
        component.laborAsync = of(<any>{ indirectStarted: testCase.indirectStarted });

        fixture.detectChanges();

        const indirectLaborButton = fixture.debugElement.query(By.css('#btnIndirectLaborStart')).nativeElement;

        expect(indirectLaborButton).toBeDefined();
        expect(indirectLaborButton.innerText).toEqual(testCase.expected);
      });
    });
  });

  [
    { component: 'mep-crewrate', fragment: 'directLabor' },
    { component: 'mep-indirectlabor', fragment: 'indirectLabor' },
    { component: 'mep-breakmaster', fragment: 'breakdownFactoring' },
    { component: 'mep-labor', fragment: null },
  ].forEach((testCase) => {
    it('should add a fragment and not trigger navigation on setVisibility', () => {
      const relativeTo = 'relativeTo';
      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');
      spyOnProperty(router, 'url').and.returnValue(relativeTo);
      component.setVisibility(testCase.component);
      expect(spy).toHaveBeenCalledWith([], {
        relativeTo: relativeTo as any,
        fragment: testCase.fragment,
        skipLocationChange: true,
      });
    });
  });
});
