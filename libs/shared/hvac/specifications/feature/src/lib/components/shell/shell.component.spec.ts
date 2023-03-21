import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { ShellComponent } from './shell.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { Directive, Input } from '@angular/core';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { of } from 'rxjs';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('ShellComponent', () => {
  let component: ShellComponent;
  let fixture: ComponentFixture<ShellComponent>;
  let mockStateService: StateService;
  let mockHvacSpecificationsFacade: HvacSpecificationsFacade;
   

  beforeEach(waitForAsync(() => {
    mockStateService = MockService(StateService, {
      featureShowSiteUnderConstruction$: of(true),
      customer$: of(<Customer>{
        accountName: 'DummyCustomerAccountNameInit'
      }),
      applicationSettings$: null
    });

    mockHvacSpecificationsFacade = MockService(HvacSpecificationsFacade);
    spyOnAllFunctions(mockHvacSpecificationsFacade);
    mockHvacSpecificationsFacade.selectedShopId$ = of('DummyShopIdInit'),

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacSpecificationsFacade, useValue: mockHvacSpecificationsFacade },
        { provide: StateService, useFactory: () => mockStateService },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule ],
      declarations: [ ShellComponent, MepSpinnerDirectiveStub ]
    })
    .compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should get the customerAccountName from customer$ subscription', () => {
      mockStateService.customer$ = of(<Customer>{
          accountName: 'DummyAccountName'
      }),
      initComponent();

      expect(component.customerAccountName).toBe('DummyAccountName');
      expect(component.isSpinnerVisible).toBe(false);
    });

    [true, false].forEach((testCase) => {
      it('should set showSiteUnderConstruction', () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.featureShowSiteUnderConstruction$ = of(testCase);
  
        const fixture : ComponentFixture<ShellComponent> = TestBed.createComponent(ShellComponent);
        const component : ShellComponent = fixture.componentInstance;
        fixture.detectChanges();
  
        expect(component.showSiteUnderConstruction).toEqual(testCase);
      });
    });
  });

  describe('ngOnInit', () => {
    it('should stop the spinner if a valid shopId is returned', () => {
      mockHvacSpecificationsFacade.selectedShopId$ = of('DummyShopId'),

      initComponent();

      expect(component.isSpinnerVisible).toBe(false);
      expect(mockHvacSpecificationsFacade.initializeShop).toHaveBeenCalledWith('DummyCustomerAccountNameInit');
    });

    it('should keep the spinner running if the shop id is not valid', () => {
      mockHvacSpecificationsFacade.selectedShopId$ = of(null),    
      initComponent();

      expect(component.isSpinnerVisible).toBe(true);
      expect(mockHvacSpecificationsFacade.initializeShop).toHaveBeenCalledWith('DummyCustomerAccountNameInit');

    });

    it('should limit the shop name if it exceeds the max length not valid', () => {
      const customerAccountNameLimited = 'a'.repeat(128);
      mockStateService.customer$ = of(<Customer>{
        accountName: customerAccountNameLimited + 'b'
      }),
      initComponent();

      expect(mockHvacSpecificationsFacade.initializeShop).toHaveBeenCalledWith(customerAccountNameLimited);
    });
  });
});
