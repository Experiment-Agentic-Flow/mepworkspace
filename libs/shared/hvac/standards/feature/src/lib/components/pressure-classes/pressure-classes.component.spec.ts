import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { PressureClassesComponent } from './pressure-classes.component';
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

describe('PressureClassesComponent', () => {
  let component: PressureClassesComponent;
  let fixture: ComponentFixture<PressureClassesComponent>;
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
      declarations: [ PressureClassesComponent, MepSpinnerDirectiveStub ]
    })
    .compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(PressureClassesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

});
