import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { LaborComponent } from './labor.component';
import { BlendedrateComponent } from '../blendedrate/blendedrate.component';
import { MockComponent, MockService } from 'ng-mocks';
import { CloseoutFacade, LaborPayloadModel, LaborSection } from '@hcworkspace/hcui/closeout/data-access';
import { of, NEVER } from 'rxjs';
import { BreakmasterComponent } from '../breakmaster/breakmaster.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { By } from '@angular/platform-browser';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Router } from '@angular/router';
import { DirectlaborComponent } from '../directlabor/directlabor.component';
import { IndirectlaborComponent } from '../indirectlabor/indirectlabor.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('LaborComponent', () => {
  let component: LaborComponent;
  let fixture: ComponentFixture<LaborComponent>;
  let router: Router;
  let closeoutFacadeStub: CloseoutFacade;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    spyOnAllFunctions(closeoutFacadeStub);
    closeoutFacadeStub.labor$ = NEVER;
    closeoutFacadeStub.onShowLaborLanding = NEVER;
    closeoutFacadeStub.onShowDirectLaborTotals = NEVER;

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = NEVER;

    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = of(true);

    router = MockService(Router, {
      navigate: jest.fn(),
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [
        LaborComponent,
        MockComponent(BlendedrateComponent),
        MockComponent(BreakmasterComponent),
        MockComponent(DirectlaborComponent),
        MockComponent(IndirectlaborComponent),
      ],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: Router, useValue: router },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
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
    const estimateId = '123';
    component.estimateId = estimateId;
    component.estimateVersion2 = false;

    component.setVisibility('mep-crewrate');
    expect(closeoutFacadeStub.sectionStarted).toHaveBeenCalledWith(LaborSection.Direct);

    component.setVisibility('mep-indirectlabor');
    expect(closeoutFacadeStub.sectionStarted).toHaveBeenCalledWith(LaborSection.Indirect);

    component.setVisibility('mep-breakmaster');
    expect(closeoutFacadeStub.sectionStarted).toHaveBeenCalledWith(LaborSection.Breakdown);
  });

  it('should call sectionStartedUsingLineItemData from closeoutFacade on setVisibility for v2 estimates', () => {
    const estimateId = '123';
    component.estimateId = estimateId;
    component.estimateVersion2 = true;

    component.setVisibility('mep-crewrate');
    expect(closeoutFacadeStub.sectionStartedUsingLineItemData).toHaveBeenCalledWith(LaborSection.Direct, estimateId);

    component.setVisibility('mep-indirectlabor');
    expect(closeoutFacadeStub.sectionStartedUsingLineItemData).toHaveBeenCalledWith(LaborSection.Indirect, estimateId);

    component.setVisibility('mep-breakmaster');
    expect(closeoutFacadeStub.sectionStartedUsingLineItemData).toHaveBeenCalledWith(LaborSection.Breakdown, estimateId);
  });

  describe('setVisibility() should be called correctly based on subSection', () => {
    it('subSection is DirectLabor', () => {
      // Arrange
      component.subSection = 'DirectLabor';
      const setSpy = jest.spyOn(component, 'setVisibility').mockImplementation(() => {});
      const checkSpy = jest.spyOn(component, 'checkShowIndirectLaborTotals').mockImplementation(() => {});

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
      const setSpy = jest.spyOn(component, 'setVisibility').mockImplementation(() => {});
      const checkSpy = jest.spyOn(component, 'checkShowIndirectLaborTotals').mockImplementation(() => {});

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
      const setSpy = jest.spyOn(component, 'setVisibility').mockImplementation(() => {});
      const checkSpy = jest.spyOn(component, 'checkShowIndirectLaborTotals').mockImplementation(() => {});

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(setSpy).toHaveBeenCalledWith('mep-indirectlabor');
      expect(checkSpy).toHaveBeenCalled();
    });

    it('should show indirect labor when navigated with laborSubSection state', () => {
      // Arrange
      component.subSection = "";
      const originalState = history.state;
      Object.defineProperty(history, 'state', {
        value: { laborSubSection: 'IndirectLabor' },
        writable: true,
        configurable: true,
      });
      jest.spyOn(component, 'checkShowIndirectLaborTotals').mockImplementation(() => {});

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.indirectLaborVisible).toBe(true);
      expect(component.directLaborMenuVisible).toBe(false);
      expect(component.crewRateVisible).toBe(false);
      expect(component.indirectLaborMenuVisible).toBe(false);
      expect(component.breakdownLaborMenuVisible).toBe(false);
      expect(component.breakMasterVisible).toBe(false);
      expect(component.returnToLaborVisible).toBe(true);

      // Cleanup
      Object.defineProperty(history, 'state', {
        value: originalState,
        writable: true,
        configurable: true,
      });
    });
  });

  it('onUpdateFooterNav() should emit', () => {
    const emitSpy = jest.spyOn(component.updateFooterNav, 'emit');
    component.onUpdateFooterNav(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onSaveLabor() should emit', () => {
    const emitSpy = jest.spyOn(component.saveLabor, 'emit');
    component.onSaveLabor(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  describe('indirectLabourGridPaddingColumns_Css() getter should return', () => {
    it('col value for UK', () => {
      component.isUKLicense = true;
      const result = component.indirectLabourGridPaddingColumns_Css;
      expect(result).toEqual('col-2');
    });
    it('default value', () => {
      component.isUKLicense = false;
      const result = component.indirectLabourGridPaddingColumns_Css;
      expect(result).toBeNull();
    });
  });

  describe('indirectLabourGridMainContent_Css() getter should return', () => {
    it('col value for UK', () => {
      component.isUKLicense = true;
      const result = component.indirectLabourGridMainContent_Css;
      expect(result).toEqual('col-8');
    });
    it('default value', () => {
      component.isUKLicense = false;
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
        const setSpy = jest.spyOn(component, 'setVisibility').mockImplementation(() => {});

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
    ].forEach((testCase) => {
      it('should have Start/Review key on Direct Labor section ', () => {
        component.laborAsync = of({ directStarted: testCase.directStarted } as LaborPayloadModel);

        fixture.detectChanges();

        const crewRateButton = document.querySelector('#crewRateBtn');

        expect(crewRateButton).toBeDefined();
        expect(crewRateButton.textContent.trim()).toEqual(testCase.expected);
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

        const breakButton = document.querySelector('#breakBtn');

        expect(breakButton).toBeDefined();
        expect(breakButton.textContent.trim()).toEqual(testCase.expected);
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

        const indirectLaborButton = document.querySelector('#btnIndirectLaborStart');

        expect(indirectLaborButton).toBeDefined();
        expect(indirectLaborButton.textContent.trim()).toEqual(testCase.expected);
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
      jest.spyOn(router, 'url', 'get').mockReturnValue(relativeTo);
      component.setVisibility(testCase.component);
      expect(router.navigate).toHaveBeenCalledWith([], {
        relativeTo: relativeTo as any,
        fragment: testCase.fragment,
        skipLocationChange: true,
      });
    });
  });
});
