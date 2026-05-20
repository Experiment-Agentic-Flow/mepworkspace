import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  HcuiTakeoffCoreFeatureModule,
  MEPFormTemplateDirective,
  TakeoffPanelComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { DxAccordionModule, DxTemplateDirective } from 'devextreme-angular';
import { SpecializedTakeoffStages } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { MockComponent, MockModule, MockService, ngMocks } from 'ng-mocks';
import { ItemPreviewGridComponent } from '../item-preview-grid/item-preview-grid.component';
import { BaseAssemblyComponent } from '../specialized-takeoff-stages/base-assembly/base-assembly.component';
import { StageItemsComponent } from '../specialized-takeoff-stages/stage-items/stage-items.component';
import { SpecializedTakeoffPanelComponent } from './specialized-takeoff-panel.component';

describe('SpecializedTakeoffPanelComponent', () => {
  let component: SpecializedTakeoffPanelComponent;
  let fixture: ComponentFixture<SpecializedTakeoffPanelComponent>;

  const assemblyFacadeMock = MockService(AssemblyFacade, {
    takeoffCommitted: jest.fn(),
    assemblyItemsAddedToPreview: jest.fn(),
    specializedAssemblyDescriptionChanged: jest.fn(),
  });
  const estimatesApiMock = MockService(EstimatesApi);
  const coreTakeoffFacadeMock = MockService(CoreTakeoffFacade);
  const navigationApiMock = MockService(NavigationApi);

  beforeEach(async () => {
    jest.clearAllMocks();

    // Initialize mocks with minimal default values to satisfy the component's initialization dependencies.
    // These values should not be used for test asssertions. Each test can and should override these values as needed.
    assemblyFacadeMock.specializedAssemblyDescription = signal(undefined);
    estimatesApiMock.currency = signal('');
    coreTakeoffFacadeMock.activeTakeoff = signal({} as any);
    navigationApiMock.sidebarWidth = signal('');

    await TestBed.configureTestingModule({
      imports: [
        SpecializedTakeoffPanelComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: NavigationApi, useValue: navigationApiMock },
        { provide: AssemblyFacade, useValue: assemblyFacadeMock },
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacadeMock },
      ],
    })
      .overrideComponent(SpecializedTakeoffPanelComponent, {
        remove: {
          imports: [
            HcuiTakeoffCoreFeatureModule,
            AngularSplitModule,
            DxAccordionModule,
            BaseAssemblyComponent,
            StageItemsComponent,
            ItemDescriptionComponent,
            ItemPreviewGridComponent,
            WbsSelectComponent,
          ],
        },
        add: {
          imports: [
            MockModule(HcuiTakeoffCoreFeatureModule),
            MockModule(AngularSplitModule),
            MockModule(DxAccordionModule),
            MockComponent(BaseAssemblyComponent),
            MockComponent(StageItemsComponent),
            MockComponent(ItemDescriptionComponent),
            MockComponent(ItemPreviewGridComponent),
            MockComponent(WbsSelectComponent),
          ],
        },
      })
      .compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(SpecializedTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('Core takeoff panel', () => {
    it('should configure core takeoff panel from template config', () => {
      navigationApiMock.sidebarWidth = signal('300px');
      createComponent();

      const corePanel = fixture.debugElement.query(By.directive(TakeoffPanelComponent))
        .componentInstance as TakeoffPanelComponent;

      expect(corePanel.title).toBe('assembliesTakeoffFeature.specializedTakeoffPanel.panelTitle');
      expect(corePanel.showCloseBtn).toBe(false);
      expect(corePanel.confirmCancelEnabled).toBe(true);
      expect(corePanel.panelWidth).toBe('calc(100% - 300px)');
      expect(corePanel.visible).toBe(true);
    });

    it('should call takeoffCommitted when core panel emits committed', () => {
      createComponent();

      const corePanel = fixture.debugElement.query(By.directive(TakeoffPanelComponent))
        .componentInstance as TakeoffPanelComponent;
      corePanel.committed.emit();

      expect(assemblyFacadeMock.takeoffCommitted).toHaveBeenCalledTimes(1);
    });
  });

  describe('Currency', () => {
    it('should compute currency symbol from estimate currency code', () => {
      estimatesApiMock.currency = signal('USD');
      createComponent();

      expect(component.currencySymbol()).toBe('$');
    });

    it('should NOT compute currency symbol from estimate currency code when it is null/undefined', () => {
      estimatesApiMock.currency = signal(null as any);
      createComponent();

      expect(component.currencySymbol()).toBe(undefined);
    });
  });

  describe('Base assembly', () => {
    describe('Accordian', () => {
      it('should set the title to match that of the selected assembly for takeoff', () => {
        coreTakeoffFacadeMock.activeTakeoff = signal({ id: 'takeoff-1', description: 'Assembly A' } as any);
        createComponent();

        expect(component.takeoffStages()[0].title).toBe('Assembly A');
      });

      it('should use transloco key for accessories accordion title', () => {
        createComponent();

        expect(component.takeoffStages()[1].title).toBe(
          'assembliesTakeoffFeature.specializedTakeoffPanel.accessoriesTitle'
        );
      });

      it('should use transloco key for wbs accordion title', () => {
        createComponent();

        expect(component.wbsAccordionItems[0].title).toBe(
          'assembliesTakeoffFeature.specializedTakeoffPanel.workBreakdownTitle'
        );
      });
    });

    describe('Add assembly', () => {
      const renderFormAndAccordionItem = (form: FormGroup) => {
        const mockFormDirective = ngMocks.findInstance(MEPFormTemplateDirective);
        ngMocks.render(mockFormDirective, mockFormDirective, form);
        fixture.detectChanges();

        const itemTemplate = ngMocks.findInstances(DxTemplateDirective).find((t) => t.dxTemplateOf === 'item');
        ngMocks.render(itemTemplate, itemTemplate, component.takeoffStages()[0]);
        fixture.detectChanges();
      };

      it('should be disabled when takeoffMeasure count and length inputs are invalid', () => {
        createComponent();

        const form = new FormGroup({
          takeoffMeasure: new FormGroup({}, { validators: [() => ({ invalid: true })] }),
        });

        renderFormAndAccordionItem(form);

        const button = fixture.debugElement.query(By.css('#addAssemblyButton'));
        expect(button.nativeElement.disabled).toBe(true);
      });

      it('should be enabled when takeoffMeasure count and length inputs are not invalid', () => {
        createComponent();

        const form = new FormGroup({
          takeoffMeasure: new FormGroup({}),
        });
        form.controls.takeoffMeasure.setErrors(null);

        renderFormAndAccordionItem(form);

        const button = fixture.debugElement.query(By.css('#addAssemblyButton'));
        expect(button.nativeElement.disabled).toBe(false);
      });

      it('should add items to preview and expand accessories accordion when clicked, and collapse wbs accordion', () => {
        createComponent();

        component.onAddBaseAssemblyClicked();

        expect(assemblyFacadeMock.assemblyItemsAddedToPreview).toHaveBeenCalledTimes(1);
        expect(component.selectedStageIndex).toEqual(SpecializedTakeoffStages.Accessories);
        expect(component.selectedWbsAccordionIndex).toEqual(-1);
      });
    });
  });

  describe('Specialized assembly right panel', () => {
    describe('Description', () => {
      it('should add the description control to the takeoff form when it has is not been added', () => {
        createComponent();
        const form = new FormGroup({});

        const control = component.getAssemblyDescriptionControl(form);

        expect(control).toBeTruthy();
        expect(form.get(component.descriptionControlName)).toBe(control);
      });

      it('should NOT add the description control to the takeoff form when already added', () => {
        const form = new FormGroup({});
        var addControlSpy = jest.spyOn(form, 'addControl');
        createComponent();

        component.getAssemblyDescriptionControl(form);
        component.getAssemblyDescriptionControl(form); // Simulating multiple calls to get control, should only be added once

        expect(addControlSpy).toHaveBeenCalledTimes(1);
      });

      it('should initialize the control with stored description', () => {
        assemblyFacadeMock.specializedAssemblyDescription = signal('Stored description');
        createComponent();
        const form = new FormGroup({});

        const control = component.getAssemblyDescriptionControl(form);

        expect(control.value).toBe('Stored description');
      });

      it('should emit description changes', () => {
        const form = new FormGroup({});
        assemblyFacadeMock.specializedAssemblyDescription = signal('');
        createComponent();

        const control = component.getAssemblyDescriptionControl(form);
        control.setValue('Updated description');

        expect(assemblyFacadeMock.specializedAssemblyDescriptionChanged).toHaveBeenCalledTimes(1);
        expect(assemblyFacadeMock.specializedAssemblyDescriptionChanged).toHaveBeenCalledWith('Updated description');
      });

      it('should sync control value when store description changes after init', () => {
        const descriptionSignal = signal('Initial');
        assemblyFacadeMock.specializedAssemblyDescription = descriptionSignal;
        createComponent();

        const control = component.assemblyDescriptionControl;
        expect(control.value).toBe('Initial');

        descriptionSignal.set('Updated from store');
        fixture.detectChanges();

        expect(control.value).toBe('Updated from store');
      });

      it('should not dispatch back to store when syncing from store', () => {
        const descriptionSignal = signal('Initial');
        assemblyFacadeMock.specializedAssemblyDescription = descriptionSignal;
        createComponent();
        jest.clearAllMocks();

        descriptionSignal.set('Updated from store');
        fixture.detectChanges();

        expect(assemblyFacadeMock.specializedAssemblyDescriptionChanged).not.toHaveBeenCalled();
      });
    });
  });

  describe('Resizing', () => {
    it('should set isResizing to true on split drag start', () => {
      createComponent();
      component.onSplitDragStart();

      expect(component.isResizing()).toBe(true);
    });

    it('should keep isResizing true after split drag end until next pointerdown', () => {
      createComponent();
      component.onSplitDragStart();
      component.onSplitDragEnd();

      expect(component.isResizing()).toBe(true);
    });

    it('should set isResizing to false after pointerdown followed by setTimeout and rAF', () => {
      jest.useFakeTimers();
      jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        cb(0);
        return 0;
      });

      createComponent();
      component.onSplitDragStart();
      component.onSplitDragEnd();

      document.dispatchEvent(new Event('pointerdown'));
      jest.runAllTimers();

      expect(component.isResizing()).toBe(false);

      jest.useRealTimers();
      jest.restoreAllMocks();
    });
  });
});
