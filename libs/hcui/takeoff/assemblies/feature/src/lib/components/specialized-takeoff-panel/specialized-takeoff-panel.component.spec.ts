import { WritableSignal, computed, signal } from '@angular/core';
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
import { MockComponent, MockModule, MockPipe, MockService, ngMocks } from 'ng-mocks';
import { Subject } from 'rxjs';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { ItemPreviewGridComponent } from '../item-preview-grid/item-preview-grid.component';
import { SpecializedTakeoffPanelComponent } from './specialized-takeoff-panel.component';

describe('SpecializedTakeoffPanelComponent', () => {
  type AssemblyFacadeStub = {
    takeoffCommitted: jest.Mock;
    assemblyItemsAddedToPreview: jest.Mock;
    specializedAssemblyDescription: WritableSignal<string>;
    specializedAssemblyDescriptionChanged: jest.Mock;
  };

  let component: SpecializedTakeoffPanelComponent;
  let fixture: ComponentFixture<SpecializedTakeoffPanelComponent>;
  let assemblyFacade: AssemblyFacadeStub;
  let activeTakeoffSubject$: Subject<any>;
  let specializedAssemblyDescriptionSignal = signal('');

  const createComponent = async (sidebarWidth = '250px', currency = 'USD') => {
    const navigationApi = {
      sidebarWidth: computed(() => sidebarWidth),
    } as NavigationApi;

    assemblyFacade = {
      takeoffCommitted: jest.fn(),
      assemblyItemsAddedToPreview: jest.fn(),
      specializedAssemblyDescription: specializedAssemblyDescriptionSignal,
      specializedAssemblyDescriptionChanged: jest.fn(),
    };

    const estimatesApi = MockService(EstimatesApi, {
      get currency() {
        return signal(currency);
      },
    });

    activeTakeoffSubject$ = new Subject<any>();
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      activeTakeoff$: activeTakeoffSubject$.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [SpecializedTakeoffPanelComponent],
      providers: [
        { provide: NavigationApi, useValue: navigationApi },
        { provide: AssemblyFacade, useValue: assemblyFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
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

    fixture = TestBed.createComponent(SpecializedTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('should create', async () => {
    await createComponent();

    expect(component).toBeTruthy();
  });

  it('should bind core takeoff panel inputs from template config', async () => {
    await createComponent('300px');

    const corePanel = fixture.debugElement.query(By.directive(TakeoffPanelComponent))
      .componentInstance as TakeoffPanelComponent;

    expect(corePanel.title).toBe('assembliesTakeoffFeature.takeoffPanel.takeoffSpecialized');
    expect(corePanel.showCloseBtn).toBe(false);
    expect(corePanel.confirmCancelEnabled).toBe(true);
    expect(corePanel.panelWidth).toBe('calc(100% - 300px)');
    expect(corePanel.visible).toBe(true);
  });

  it('should expose the estimate currency signal', async () => {
    await createComponent('250px', 'USD');

    expect(component.currency()).toBe('USD');
  });

  it('should compute currency symbol from currency code', async () => {
    await createComponent('250px', 'USD');

    expect(component.currencySymbol()).toBe('$');
  });

  it('should call takeoffCommitted when core panel emits committed', async () => {
    await createComponent();

    const corePanel = fixture.debugElement.query(By.directive(TakeoffPanelComponent))
      .componentInstance as TakeoffPanelComponent;
    corePanel.committed.emit();

    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalledTimes(1);
  });

  describe('Base assembly accordian', () => {
    it('should set the title to match that of the selected assembly for takeoff', async () => {
      await createComponent();

      activeTakeoffSubject$.next({ id: 'takeoff-1', description: 'Assembly A' });
      fixture.detectChanges();

      expect(component.accordionItems[0].title).toBe('Assembly A');
    });

    it('should use transloco key for accessories accordion title', async () => {
      await createComponent();

      expect(component.accordionItems[1].title).toBe('assembliesTakeoffFeature.takeoffPanel.accessoriesTitle');
    });

    it('should use transloco key for wbs accordion title', async () => {
      await createComponent();

      expect(component.wbsAccordionItems[0].title).toBe('assembliesTakeoffFeature.takeoffPanel.workBreakdownTitle');
    });
  });

  describe('onAddBaseAssemblyClicked', () => {
    it('should add base assembly items and expand the accessories accordion item', async () => {
      await createComponent();

      component.onAddBaseAssemblyClicked();

      expect(assemblyFacade.assemblyItemsAddedToPreview).toHaveBeenCalledTimes(1);
      expect(component.accordionSelectedItems).toEqual([component.accordionItems[1]]);
    });
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should set isAssemblyItemSearchVisible to true', async () => {
      await createComponent();
      component.isAssemblyItemSearchVisible = false;

      component.onAddAssemblyItemClicked();

      expect(component.isAssemblyItemSearchVisible).toEqual(true);
    });
  });

  describe('onAssemblyItemSearchClosed', () => {
    it('should set isAssemblyItemSearchVisible to false', async () => {
      await createComponent();
      component.isAssemblyItemSearchVisible = true;

      component.onAssemblyItemSearchClosed();

      expect(component.isAssemblyItemSearchVisible).toEqual(false);
    });
  });

  describe('Specialized assembly description control', () => {
    it('should add the description control to the takeoff form when it has is not been added', async () => {
      await createComponent();
      const form = new FormGroup({});

      const control = component.getSpecializedAssemblyDescriptionControl(form);

      expect(control).toBeTruthy();
      expect(form.get(component.specializedAssemblyDescriptionControlName)).toBe(control);
    });

    it('should NOT add the description control to the takeoff form when already added', async () => {
      const form = new FormGroup({});
      var addControlSpy = jest.spyOn(form, 'addControl');
      await createComponent();

      component.getSpecializedAssemblyDescriptionControl(form);
      component.getSpecializedAssemblyDescriptionControl(form); // Simulating multiple calls to get control, should only be added once

      expect(addControlSpy).toHaveBeenCalledTimes(1);
    });

    it('should initiaze the control with stored description', async () => {
      specializedAssemblyDescriptionSignal.set('Stored description');
      await createComponent();
      const form = new FormGroup({});

      const control = component.getSpecializedAssemblyDescriptionControl(form);

      expect(control.value).toBe('Stored description');
    });

    it('should initialize the control with empty when no stored description', async () => {
      specializedAssemblyDescriptionSignal.set(undefined);
      await createComponent();
      const form = new FormGroup({});

      const control = component.getSpecializedAssemblyDescriptionControl(form);

      expect(control.value).toBe('');
    });

    it('should emit description changes', async () => {
      await createComponent();
      const form = new FormGroup({});
      specializedAssemblyDescriptionSignal.set('');

      const control = component.getSpecializedAssemblyDescriptionControl(form);
      control.setValue('Updated description');

      expect(assemblyFacade.specializedAssemblyDescriptionChanged).toHaveBeenCalledTimes(1);
      expect(assemblyFacade.specializedAssemblyDescriptionChanged).toHaveBeenCalledWith('Updated description');
    });
  });

  describe('Add assembly button', () => {
    const renderFormAndAccordionItem = (form: FormGroup) => {
      const mockFormDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockFormDirective, mockFormDirective, form);
      fixture.detectChanges();

      const itemTemplate = ngMocks.findInstances(DxTemplateDirective).find((t) => t.dxTemplateOf === 'item');
      ngMocks.render(itemTemplate, itemTemplate, component.accordionItems[0]);
      fixture.detectChanges();
    };

    it('should be disabled when takeoffMeasure count and length inputs has invalid error', async () => {
      await createComponent();

      const form = new FormGroup({
        takeoffMeasure: new FormGroup({}, { validators: [() => ({ invalid: true })] }),
      });

      renderFormAndAccordionItem(form);

      const button = fixture.debugElement.query(By.css('#addAssemblyButton'));
      expect(button.nativeElement.disabled).toBe(true);
    });

    it('should be enabled when takeoffMeasure count and length inputs have no errors', async () => {
      await createComponent();

      const form = new FormGroup({
        takeoffMeasure: new FormGroup({}),
      });
      form.controls.takeoffMeasure.setErrors(null);

      renderFormAndAccordionItem(form);

      const button = fixture.debugElement.query(By.css('#addAssemblyButton'));
      expect(button.nativeElement.disabled).toBe(false);
    });
  });
});
