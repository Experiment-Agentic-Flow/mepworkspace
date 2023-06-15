import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { MockComponent, MockDirective, MockRender, MockService, ngMocks } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CustomItemsTakeoffDetailComponent } from '../custom-items-takeoff-detail/custom-items-takeoff-detail.component';
import { CustomItemsTakeoffPanelComponent } from './custom-items-takeoff-panel.component';

describe('CustomItemsTakeoffPanelComponent', () => {
  let component: CustomItemsTakeoffPanelComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffPanelComponent>;
  let stateServiceStub = MockService(StateService, {
    currencySymbol$: of('USD'),
  });

  beforeEach(waitForAsync(() => {
    const customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade, { takeoffCommitted() {} });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        CustomItemsTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(CustomItemsTakeoffDetailComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffAutoFittingsToggleComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: () => stateServiceStub },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
      ],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(CustomItemsTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    initComponent();
    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.sharedTakeoffFeature.takeoffPanel.takeoffItem');
  });

  it('should send takeoffForm to detail component', () => {
    initComponent();

    const expectedForm = new FormGroup({});
    const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
    ngMocks.render(mockDirective, mockDirective, expectedForm);

    const detailComponent = fixture.debugElement
      .query(By.directive(CustomItemsTakeoffDetailComponent))
      .injector.get(CustomItemsTakeoffDetailComponent);

    expect(detailComponent).toBeTruthy();
    expect(detailComponent.takeoffForm).toBe(expectedForm);
  });

  it('should set currency value from stateService', () => {
    const expectedCurrency = 'USD';
    let stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of(expectedCurrency);
    initComponent();

    component.ngOnInit();
    let result;
    component.currency$.subscribe((currency) => (result = currency));

    expect(result).toEqual(expectedCurrency);
  });

  describe('Automatic Fittings', () => {
    it('should show auto fittings when enabled', () => {
      const fixture = MockRender(CustomItemsTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, {});

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).not.toBeNull();
    });

    it('should hide auto fittings when disabled', () => {
      const fixture = MockRender(CustomItemsTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = false;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective);

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).toBeNull();
    });
  });

  describe('onTakeoffCommitted()', () => {
    it('should call takeoffCommitted()', () => {
      const fixture = TestBed.createComponent(CustomItemsTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const facade = TestBed.inject(CustomItemsTakeoffFacade);
      const takeoffCommittedSpy = spyOn(facade, 'takeoffCommitted');
      component.onTakeoffCommitted();

      expect(takeoffCommittedSpy).toHaveBeenCalled();
    });
  });
});
