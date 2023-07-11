import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateCustomItemPanelComponent } from './create-custom-item-panel.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TakeoffLaborComponent, TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { By } from '@angular/platform-browser';
import { MockComponent, MockDirective, MockRender, ngMocks } from 'ng-mocks';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { FormGroup } from '@angular/forms';
import { CreateCustomItemDetailComponent } from '../create-custom-item-detail/create-custom-item-detail.component';

describe('CreateCustomItemPanelComponent', () => {
  let component: CreateCustomItemPanelComponent;
  let fixture: ComponentFixture<CreateCustomItemPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [
        CreateCustomItemPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffLaborComponent),
        MockComponent(CreateCustomItemDetailComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective),
      ],
      providers: [ { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateCustomItemPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    initComponent();
    const panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.takeoffCustomItemsFeature.customItem.customItemTitle');
  });

  describe('TakeoffLaborComponent', () => {
    it('should have the takeoffForm set', () => {
      initComponent();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective)[1];
      ngMocks.render(mockDirective, mockDirective, expectedForm);


      const laborComponent = fixture.debugElement
        .query(By.directive(TakeoffLaborComponent))
        .injector.get(TakeoffLaborComponent);

      expect(laborComponent.takeoffForm).toBe(expectedForm);
    });

    it('should be editable', () => {
      initComponent();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective)[1];
      ngMocks.render(mockDirective, mockDirective, expectedForm);


      const laborComponent = fixture.debugElement
        .query(By.directive(TakeoffLaborComponent))
        .injector.get(TakeoffLaborComponent);

      expect(laborComponent.isEditable).toBe(true);
    });
  });

  describe('CreateCustomItemDetailComponent', () => {
    it('should have the takeoffForm set', () => {
      initComponent();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);


      const createCustomItemDetailComponent = fixture.debugElement
        .query(By.directive(CreateCustomItemDetailComponent))
        .injector.get(CreateCustomItemDetailComponent);

      expect(createCustomItemDetailComponent.takeoffForm).toBe(expectedForm);
    });

    it('should have AutoFittingsEnabled when isAutoFittingsEnabled inputted as true', () => {
      initComponent();
      component.isAutoFittingsEnabled = true;

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective);

      const createCustomItemDetailComponent = fixture.debugElement
        .query(By.directive(CreateCustomItemDetailComponent))
        .injector.get(CreateCustomItemDetailComponent);
      expect(createCustomItemDetailComponent.isAutoFittingsEnabled).toBeTrue();
    });

    it('should not have AutoFittingsEnabled when isAutoFittingsEnabled inputted as false', () => {
      initComponent();
      component.isAutoFittingsEnabled = false;

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective);

      const createCustomItemDetailComponent = fixture.debugElement
        .query(By.directive(CreateCustomItemDetailComponent))
        .injector.get(CreateCustomItemDetailComponent);
      expect(createCustomItemDetailComponent.isAutoFittingsEnabled).toBeFalse();
    });
  });

});
