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
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule, TranslocoPipe } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { DxAccordionModule, DxTemplateDirective } from 'devextreme-angular';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { MockComponent, MockModule, MockPipe, ngMocks } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { ItemPreviewGridComponent } from '../item-preview-grid/item-preview-grid.component';
import { SpecializedTakeoffPanelComponent } from './specialized-takeoff-panel.component';

describe('SpecializedTakeoffPanelComponent', () => {
  let component: SpecializedTakeoffPanelComponent;
  let fixture: ComponentFixture<SpecializedTakeoffPanelComponent>;

  const assemblyFacadeMock = {
    takeoffCommitted: jest.fn(),
    assemblyItemsAddedToPreview: jest.fn(),
    specializedAssemblyDescription: null,
    specializedAssemblyDescriptionChanged: jest.fn(),
  };
  const estimatesApiMock = {
    currency: null,
  };
  const coreTakeoffFacadeMock = {
    activeTakeoff$: null,
  };
  const navigationApiMock = {
    sidebarWidth: null,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    // Initialize signals and observables on mocks. Specifying minimal default values to satisfy the component's dependencies and creation.
    // These values should not be used for test asssertions. Each test can and should override these values as needed.
    assemblyFacadeMock.specializedAssemblyDescription = signal(null);
    estimatesApiMock.currency = signal(null);
    coreTakeoffFacadeMock.activeTakeoff$ = new BehaviorSubject<any>({});
    navigationApiMock.sidebarWidth = signal('');

    await TestBed.configureTestingModule({
      imports: [SpecializedTakeoffPanelComponent],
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
            AssemblyItemSearchComponent,
            AssemblyItemsGridComponent,
            AssemblyTakeoffDetailComponent,
            ItemDescriptionComponent,
            ItemPreviewGridComponent,
            WbsSelectComponent,
            TranslocoModule,
          ],
        },
        add: {
          imports: [
            MockModule(HcuiTakeoffCoreFeatureModule),
            MockModule(AngularSplitModule),
            MockModule(DxAccordionModule),
            MockComponent(AssemblyItemSearchComponent),
            MockComponent(AssemblyItemsGridComponent),
            MockComponent(AssemblyTakeoffDetailComponent),
            MockComponent(ItemDescriptionComponent),
            MockComponent(ItemPreviewGridComponent),
            MockComponent(WbsSelectComponent),
            MockPipe(TranslocoPipe, (value: string) => value),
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

      expect(corePanel.title).toBe('assembliesTakeoffFeature.takeoffPanel.takeoffSpecialized');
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
    it('should expose the estimate currency signal', () => {
      estimatesApiMock.currency.set('USD');
      createComponent();

      expect(component.currency()).toBe('USD');
    });

    it('should compute currency symbol from estimate currency code', () => {
      estimatesApiMock.currency.set('USD');
      createComponent();

      expect(component.currencySymbol()).toBe('$');
    });

    it('should NOT compute currency symbol from estimate currency code when it is null/undefined', () => {
      estimatesApiMock.currency.set(null);
      createComponent();

      expect(component.currencySymbol()).toBe(undefined);
    });
  });

  describe('Base assembly', () => {
    describe('Accordian', () => {
      it('should set the title to match that of the selected assembly for takeoff', () => {
        createComponent();

        coreTakeoffFacadeMock.activeTakeoff$.next({ id: 'takeoff-1', description: 'Assembly A' });
        fixture.detectChanges();

        expect(component.accordionItems[0].title).toBe('Assembly A');
      });

      it('should use transloco key for accessories accordion title', () => {
        createComponent();

        expect(component.accordionItems[1].title).toBe('assembliesTakeoffFeature.takeoffPanel.accessoriesTitle');
      });

      it('should use transloco key for wbs accordion title', () => {
        createComponent();

        expect(component.wbsAccordionItems[0].title).toBe('assembliesTakeoffFeature.takeoffPanel.workBreakdownTitle');
      });
    });

    describe('Add assembly', () => {
      const renderFormAndAccordionItem = (form: FormGroup) => {
        const mockFormDirective = ngMocks.findInstance(MEPFormTemplateDirective);
        ngMocks.render(mockFormDirective, mockFormDirective, form);
        fixture.detectChanges();

        const itemTemplate = ngMocks.findInstances(DxTemplateDirective).find((t) => t.dxTemplateOf === 'item');
        ngMocks.render(itemTemplate, itemTemplate, component.accordionItems[0]);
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

      it('should add items to preview and expand accessories accordion when clicked', () => {
        createComponent();

        component.onAddBaseAssemblyClicked();

        expect(assemblyFacadeMock.assemblyItemsAddedToPreview).toHaveBeenCalledTimes(1);
        expect(component.accordionSelectedItems).toEqual([component.accordionItems[1]]);
      });
    });

    describe('Adding items to assembly', () => {
      it('should show AssemblyItemSearch when AddAssemblyItem clicked', () => {
        createComponent();
        component.isAssemblyItemSearchVisible = false;

        component.onAddAssemblyItemClicked();

        expect(component.isAssemblyItemSearchVisible).toEqual(true);
      });

      it('should hide AssemblyItemSearch when search close event fires', () => {
        createComponent();
        component.isAssemblyItemSearchVisible = true;

        component.onAssemblyItemSearchClosed();

        expect(component.isAssemblyItemSearchVisible).toEqual(false);
      });
    });
  });

  describe('Specialized assembly right panel', () => {
    describe('Description', () => {
      it('should add the description control to the takeoff form when it has is not been added', () => {
        createComponent();
        const form = new FormGroup({});

        const control = component.getSpecializedAssemblyDescriptionControl(form);

        expect(control).toBeTruthy();
        expect(form.get(component.specializedAssemblyDescriptionControlName)).toBe(control);
      });

      it('should NOT add the description control to the takeoff form when already added', () => {
        const form = new FormGroup({});
        var addControlSpy = jest.spyOn(form, 'addControl');
        createComponent();

        component.getSpecializedAssemblyDescriptionControl(form);
        component.getSpecializedAssemblyDescriptionControl(form); // Simulating multiple calls to get control, should only be added once

        expect(addControlSpy).toHaveBeenCalledTimes(1);
      });

      it('should initiaze the control with stored description', () => {
        assemblyFacadeMock.specializedAssemblyDescription.set('Stored description');
        createComponent();
        const form = new FormGroup({});

        const control = component.getSpecializedAssemblyDescriptionControl(form);

        expect(control.value).toBe('Stored description');
      });

      it('should initialize the control with empty when no stored description', () => {
        assemblyFacadeMock.specializedAssemblyDescription.set(undefined);
        createComponent();
        const form = new FormGroup({});

        const control = component.getSpecializedAssemblyDescriptionControl(form);

        expect(control.value).toBe('');
      });

      it('should emit description changes', () => {
        const form = new FormGroup({});
        assemblyFacadeMock.specializedAssemblyDescription.set('');
        createComponent();

        const control = component.getSpecializedAssemblyDescriptionControl(form);
        control.setValue('Updated description');

        expect(assemblyFacadeMock.specializedAssemblyDescriptionChanged).toHaveBeenCalledTimes(1);
        expect(assemblyFacadeMock.specializedAssemblyDescriptionChanged).toHaveBeenCalledWith('Updated description');
      });
    });
  });
});
