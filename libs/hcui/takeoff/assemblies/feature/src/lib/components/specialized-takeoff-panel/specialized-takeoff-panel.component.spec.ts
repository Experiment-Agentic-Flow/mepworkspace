import { signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import {
  HcuiTakeoffCoreFeatureModule,
  MEPFormTemplateDirective,
  TakeoffPanelComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { DxAccordionModule, DxTemplateDirective } from 'devextreme-angular';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import {
  PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS,
  SpecializedTakeoffStages,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Subject } from 'rxjs';
import { MockComponent, MockModule, MockService, ngMocks } from 'ng-mocks';
import { ItemPreviewGridComponent } from '../item-preview-grid/item-preview-grid.component';
import { BaseAssemblyComponent } from '../specialized-takeoff-stages/base-assembly/base-assembly.component';
import { StageItemsComponent } from '../specialized-takeoff-stages/stage-items/stage-items.component';
import { SpecializedTakeoffPanelComponent } from './specialized-takeoff-panel.component';

describe('SpecializedTakeoffPanelComponent', () => {
  let component: SpecializedTakeoffPanelComponent;
  let fixture: ComponentFixture<SpecializedTakeoffPanelComponent>;
  let assemblyFacadeMock: AssemblyFacade;
  let estimatesApiMock: EstimatesApi;
  let coreTakeoffApiMock: CoreTakeoffApi;
  let navigationApiMock: NavigationApi;

  beforeEach(async () => {
    jest.clearAllMocks();

    // Initialize mocks fresh each test with minimal default values.
    // Each test can override these values as needed for its specific scenario.
    assemblyFacadeMock = MockService(AssemblyFacade, {
      takeoffCommitted: jest.fn(),
      stageItemAddedToPreview: jest.fn(),
      specializedAssemblyDescriptionChanged: jest.fn(),
      assemblyCategoryChanged: jest.fn(),
      specializedStageItemDeselected: jest.fn(),
      previewAssemblyItems: signal([]),
      specializedAssemblyDescription: signal(undefined),
      stageItemLoading: signal(false),
    });
    estimatesApiMock = MockService(EstimatesApi, { currency: signal('') });
    coreTakeoffApiMock = MockService(CoreTakeoffApi, { activeTakeoff: signal({} as any) });
    navigationApiMock = MockService(NavigationApi, { sidebarWidth: signal('') });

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
      .overrideProvider(CoreTakeoffApi, { useFactory: () => coreTakeoffApiMock })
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

    it('should abort commit when parallel runs exceed base runs', () => {
      assemblyFacadeMock.previewAssemblyItems = signal([
        {
          assemblyCategory: AssemblyCategory.SpecializedBase,
          parallelRuns: 2,
          runsToFill: 2,
        },
        {
          assemblyCategory: AssemblyCategory.SpecializedAccessories,
          runsToFill: 3,
        },
      ] as any);
      createComponent();

      component.onTakeoffCommitted();

      expect(component.abortCommit()).toBe(true);
      expect(assemblyFacadeMock.takeoffCommitted).not.toHaveBeenCalled();
    });

    it('should not abort commit when preview items list is empty', () => {
      assemblyFacadeMock.previewAssemblyItems = signal(undefined);
      createComponent();

      component.onTakeoffCommitted();

      expect(component.abortCommit()).toBe(false);
      expect(assemblyFacadeMock.takeoffCommitted).toHaveBeenCalled();
    });

    it('should not show warning dialog if is already open', () => {
      assemblyFacadeMock.previewAssemblyItems = signal([
        {
          assemblyCategory: AssemblyCategory.SpecializedBase,
          parallelRuns: 2,
          runsToFill: 2,
        },
        {
          assemblyCategory: AssemblyCategory.SpecializedAccessories,
          runsToFill: 3,
        },
      ] as any);
      createComponent();

      component.isParallelRunsWarningOpen.set(true);

      component.onTakeoffCommitted();

      expect(assemblyFacadeMock.takeoffCommitted).not.toHaveBeenCalled();
      expect(component.isParallelRunsWarningOpen()).toBe(true);
    });

    it('should show warning dialog when parallel runs exceed base runs', () => {
      assemblyFacadeMock.previewAssemblyItems = signal([
        {
          assemblyCategory: AssemblyCategory.SpecializedBase,
          parallelRuns: 2,
          runsToFill: 2,
        },
        {
          assemblyCategory: AssemblyCategory.SpecializedAccessories,
          runsToFill: 3,
        },
      ] as any);
      createComponent();

      component.onTakeoffCommitted();

      expect(component.isParallelRunsWarningOpen()).toBe(true);
    });

    it('should close the warning dialog and set isParallelRunsWarningOpen to false when the dialog is closed', fakeAsync(() => {
      assemblyFacadeMock.previewAssemblyItems = signal([
        {
          assemblyCategory: AssemblyCategory.SpecializedBase,
          parallelRuns: 2,
          runsToFill: 2,
        },
        {
          assemblyCategory: AssemblyCategory.SpecializedAccessories,
          runsToFill: 3,
        },
      ] as any);
      const dialogClosed$ = new Subject<void>();
      const mepDialogService = TestBed.inject(MepDialogService);
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: dialogClosed$,
      } as any);

      createComponent();
      component.onTakeoffCommitted();

      expect(component.isParallelRunsWarningOpen()).toBe(true);

      dialogClosed$.next();
      dialogClosed$.complete();

      tick();

      expect(component.isParallelRunsWarningOpen()).toBe(false);
    }));

    it('should expose stage item loading signal from facade', () => {
      const stageItemLoading = assemblyFacadeMock.stageItemLoading as ReturnType<typeof signal<boolean>>;
      stageItemLoading.set(true);
      createComponent();

      expect(component.stageItemLoading()).toBe(true);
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
    describe('Accordion', () => {
      it('should set the title to match that of the selected assembly for takeoff', () => {
        coreTakeoffApiMock.activeTakeoff = signal({ id: 'takeoff-1', description: 'Assembly A' } as any);
        createComponent();

        expect(component.takeoffStages()[0].title).toBe('Assembly A');
      });

      it('should use transloco key for accessories accordion title', () => {
        createComponent();

        expect(component.takeoffStages()[1].title).toBe(
          'assembliesTakeoffFeature.specializedTakeoffPanel.accessoriesTitle'
        );
      });

      it('should use transloco key for wiring accordion title', () => {
        createComponent();

        expect(component.takeoffStages()[2].title).toBe('assembliesTakeoffFeature.specializedTakeoffPanel.wiringTitle');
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
        coreTakeoffApiMock.activeTakeoff = signal({
          itemId: 'item-123',
          pricing: { priceTotal: 50 },
          labor: { laborTotal: 25 },
        } as any);
        createComponent();

        component.onAddBaseAssemblyClicked();

        expect(assemblyFacadeMock.stageItemAddedToPreview).toHaveBeenCalled();
        expect(component.selectedStageIndex).toEqual(SpecializedTakeoffStages.Accessories);
        expect(component.selectedWbsAccordionIndex).toEqual(-1);
      });

      it('should enable next stages when base assembly is added', () => {
        coreTakeoffApiMock.activeTakeoff = signal({
          itemId: 'item-789',
          pricing: { priceTotal: 100 },
          labor: { laborTotal: 50 },
        } as any);
        createComponent();
        component.onAddBaseAssemblyClicked();
        component
          .takeoffStages()
          .filter((stage) => stage.key !== SpecializedTakeoffStages.BaseAssembly)
          .forEach((stage) => {
            expect(stage.disabled).toBe(false);
          });
      });
    });
  });

  describe('onStageChanged', () => {
    it('should dispatch assemblyCategoryChanged with SpecializedBase when stage index is BaseAssembly', () => {
      createComponent();

      component.onStageChanged(SpecializedTakeoffStages.BaseAssembly);

      expect(assemblyFacadeMock.assemblyCategoryChanged).toHaveBeenCalledWith(AssemblyCategory.SpecializedBase);
    });

    it('should dispatch assemblyCategoryChanged with SpecializedAccessories when stage index is Accessories', () => {
      createComponent();

      component.onStageChanged(SpecializedTakeoffStages.Accessories);

      expect(assemblyFacadeMock.assemblyCategoryChanged).toHaveBeenCalledWith(AssemblyCategory.SpecializedAccessories);
    });

    it('should dispatch assemblyCategoryChanged with SpecializedWiring when stage index is Wiring', () => {
      createComponent();

      component.onStageChanged(SpecializedTakeoffStages.Wiring);

      expect(assemblyFacadeMock.assemblyCategoryChanged).toHaveBeenCalledWith(AssemblyCategory.SpecializedWiring);
    });

    it('should NOT dispatch assemblyCategoryChanged when stageIndex has no mapped category', () => {
      createComponent();

      component.onStageChanged(999 as any);

      expect(assemblyFacadeMock.assemblyCategoryChanged).not.toHaveBeenCalled();
    });

    it('should dispatch specializedStageItemDeselected', fakeAsync(() => {
      createComponent();

      component.onStageChanged(SpecializedTakeoffStages.Accessories);
      tick();

      expect(assemblyFacadeMock.specializedStageItemDeselected).toHaveBeenCalled();
    }));
  });

  describe('getStepBadgeColor', () => {
    it('should return base stage color for BaseAssembly stage', () => {
      createComponent();

      expect(component.getStepBadgeColor(SpecializedTakeoffStages.BaseAssembly)).toBe(
        PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedBase]
      );
    });

    it('should return accessories stage color for Accessories stage', () => {
      createComponent();

      expect(component.getStepBadgeColor(SpecializedTakeoffStages.Accessories)).toBe(
        PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedAccessories]
      );
    });

    it('should return wiring stage color for Wiring stage', () => {
      createComponent();

      expect(component.getStepBadgeColor(SpecializedTakeoffStages.Wiring)).toBe(
        PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[AssemblyCategory.SpecializedWiring]
      );
    });

    it('should return transparent when stage has no mapped assembly category', () => {
      createComponent();

      expect(component.getStepBadgeColor(999 as SpecializedTakeoffStages)).toBe('transparent');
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
});
