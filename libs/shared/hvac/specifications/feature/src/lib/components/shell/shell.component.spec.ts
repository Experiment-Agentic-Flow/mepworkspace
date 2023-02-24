/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { ShellComponent } from './shell.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { Directive, Input } from '@angular/core';
import { State } from '@ngrx/store';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { EMPTY, of } from 'rxjs';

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

  beforeEach(async(() => {
    mockStateService = MockService(StateService, {
      customer$: of(<Customer>{
        accountName: 'DummyAccountNameInit'
      }),
      applicationSettings$: null
    });

    mockHvacSpecificationsFacade = MockService(HvacSpecificationsFacade);
    spyOnAllFunctions(mockHvacSpecificationsFacade);
    mockHvacSpecificationsFacade.selectedShopId$ = of('DummyShopIdInit'),
    mockHvacSpecificationsFacade.shops$ = of([]);    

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
    it('should get the currentCustomerName from customer$ subscription', () => {
      mockStateService.customer$ = of(<Customer>{
          accountName: 'DummyCompanyName'
      }),
      initComponent();

      expect(component.currentCustomerName).toBe('DummyCompanyName');
      expect(component.isSpinnerVisible).toBe(false);
    });
  });

  describe('ngOnInit', () => {
    it('should stop the spinner if a valid shopId is returned', () => {
      mockHvacSpecificationsFacade.selectedShopId$ = of('DummyShopId'),

      initComponent();

      expect(component.isSpinnerVisible).toBe(false);
      expect(mockHvacSpecificationsFacade.initializeShop).toHaveBeenCalledWith('DummyAccountNameInit');
    });

    it('should keep the spinner running if the shop id is not valid', () => {
      mockHvacSpecificationsFacade.selectedShopId$ = of(null),    
      initComponent();

      expect(component.isSpinnerVisible).toBe(true);
      expect(mockHvacSpecificationsFacade.initializeShop).toHaveBeenCalledWith('DummyAccountNameInit');

    });
  });
});
