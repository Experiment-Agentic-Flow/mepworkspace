import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateCustomItemPanelComponent } from './create-custom-item-panel.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { By } from '@angular/platform-browser';
import { MockComponent, MockDirective, MockRender, ngMocks } from 'ng-mocks';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';

describe('CreateCustomItemPanelComponent', () => {
  let component: CreateCustomItemPanelComponent;
  let fixture: ComponentFixture<CreateCustomItemPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [CreateCustomItemPanelComponent, MockComponent(TakeoffPanelComponent),  MockDirective(MEPFormTemplateDirective),MockComponent(TakeoffAutoFittingsToggleComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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

  describe('Automatic Fittings', () => {
    it('should show auto fittings when enabled', () => {
      const fixture = MockRender(CreateCustomItemPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, {});

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).not.toBeNull();
    });

    it('should hide auto fittings when disabled', () => {
      const fixture = MockRender(CreateCustomItemPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = false;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective);

      let toggle = fixture.debugElement.query(By.directive(TakeoffAutoFittingsToggleComponent));
      expect(toggle).toBeNull();
    });
  });

});
