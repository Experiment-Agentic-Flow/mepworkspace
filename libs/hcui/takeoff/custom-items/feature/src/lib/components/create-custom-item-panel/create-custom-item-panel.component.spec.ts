import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateCustomItemPanelComponent } from './create-custom-item-panel.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { By } from '@angular/platform-browser';
import { MockComponent, MockDirective, MockService} from 'ng-mocks';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';

describe('CreateCustomItemPanelComponent', () => {
  let component: CreateCustomItemPanelComponent;
  let fixture: ComponentFixture<CreateCustomItemPanelComponent>;
  let stateServiceStub = MockService(StateService, {
    currencySymbol$: of('USD'),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [
        CreateCustomItemPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffAutoFittingsToggleComponent),
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: () => stateServiceStub },],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCustomItemPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.takeoffCustomItemsFeature.customItem.customItemTitle');
  });
  
  it('should set currency value from stateService', () => {
    const expectedCurrency = 'USD';
    let stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of(expectedCurrency);

    component.ngOnInit();
    let result;
    component.currency$.subscribe((currency) => (result = currency));

    expect(result).toEqual(expectedCurrency);
  });
});
