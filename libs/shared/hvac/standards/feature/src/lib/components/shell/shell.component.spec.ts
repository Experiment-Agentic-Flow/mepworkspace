import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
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
  let mockHvacStandardsFacade: HvacStandardsFacade;
   

  beforeEach(waitForAsync(() => {
    mockStateService = MockService(StateService, {
      customer$: of(<Customer>{
        accountName: 'DummyCustomerAccountNameInit'
      }),
      applicationSettings$: null
    });

    mockHvacStandardsFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(mockHvacStandardsFacade);
    mockHvacStandardsFacade.selectedShopId$ = of('DummyShopIdInit'),

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: mockHvacStandardsFacade },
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
  });

  describe('ngOnInit', () => {
    it('should stop the spinner if a valid shopId is returned', () => {
      mockHvacStandardsFacade.selectedShopId$ = of('DummyShopId'),

      initComponent();

      expect(component.isSpinnerVisible).toBe(false);
      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith('DummyCustomerAccountNameInit');
    });

    it('should keep the spinner running if the shop id is not valid', () => {
      mockHvacStandardsFacade.selectedShopId$ = of(null),    
      initComponent();

      expect(component.isSpinnerVisible).toBe(true);
      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith('DummyCustomerAccountNameInit');

    });

    it('should limit the shop name if it exceeds the max length not valid', () => {
      const customerAccountNameLimited = 'a'.repeat(128);
      mockStateService.customer$ = of(<Customer>{
        accountName: customerAccountNameLimited + 'b'
      }),
      initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(customerAccountNameLimited);
    });
  });
});
