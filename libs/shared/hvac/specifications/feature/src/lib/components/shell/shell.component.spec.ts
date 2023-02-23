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

  const hvacSpecificationsFacadeStub = {
    selectedShopId$: of('DummyShopId'),
    shops$: undefined,
    store: undefined,
    initializeShop: function (companyName: string): void {}
  };

  const hvacSpecificationsStateServiceStub : StateService = {
    customer$: of(<Customer>{
      accountName: 'DummyAccountName'
    }),
    applicationSettings$: null
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacSpecificationsFacade, useFactory: () => MockService(HvacSpecificationsFacade, hvacSpecificationsFacadeStub) },
        { provide: StateService, useFactory: () => hvacSpecificationsStateServiceStub },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule ],
      declarations: [ ShellComponent, MepSpinnerDirectiveStub ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
