import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import {
  SpecializedCategory,
  SpecializedItemContentType,
  SpecializedStageItem,
  SpecializedTakeoffStages,
  StageHeader,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTreeListComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { AssemblyEditorShellComponent } from '../../assembly-editor-shell/assembly-editor-shell.component';
import { AssemblyItemSearchComponent } from '../../assembly-item-search/assembly-item-search.component';
import { StageItemsComponent } from './stage-items.component';

validateDevExtremeLicense();
describe('StageItemsComponent', () => {
  let fixture: ComponentFixture<StageItemsComponent>;
  let component: StageItemsComponent;
  let assemblyFacadeMock: AssemblyFacade;

  beforeEach(async () => {
    jest.resetAllMocks();
    assemblyFacadeMock = MockService(AssemblyFacade, {
      specializedAccessoriesItems: signal([]),
      specializedWiringItems: signal([]),
      selectedStageHeader: signal(undefined),
      selectedStageHeaderKey: signal(undefined),
      selectedStageItem: signal(undefined),
      assemblyCategory: signal(undefined),
      assemblyType: signal(AssemblyType.LengthAndCount),
      assemblyNumberOfRuns: signal(1),
      assemblyCount$: EMPTY,
      assemblyLength$: EMPTY,
      specializedStageItemSelected: jest.fn(),
      specializedStageItemDeselected: jest.fn(),
      stageCountChanged: jest.fn(),
      stageLengthChanged: jest.fn(),
      numberOfRunsChanged: jest.fn(),
      stageItemAddedToPreview: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        StageItemsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: AssemblyFacade, useValue: assemblyFacadeMock }],
    })
      .overrideComponent(StageItemsComponent, {
        remove: { imports: [AssemblyEditorShellComponent, AssemblyItemSearchComponent, SharedLegacyUiModule] },
        add: {
          imports: [
            MockComponent(AssemblyEditorShellComponent),
            MockComponent(AssemblyItemSearchComponent),
            MockModule(SharedLegacyUiModule),
          ],
        },
      })
      .compileComponents();
  });

  function setup(): void {
    fixture = TestBed.createComponent(StageItemsComponent);
    component = fixture.componentInstance;
  }

  const resolveStageTreeList = () =>
    fixture.debugElement.query(By.css('[data-test-tree="stage-items"]')).injector.get(DxTreeListComponent);

  describe('tree configuration', () => {
    it('should bind datasource to stageItems signal when stage type is accessories', () => {
      const expectedItems = [
        {
          id: 'acc-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Accessory item',
          category: AssemblyCategory.SpecializedAccessories as SpecializedCategory,
        },
      ];
      assemblyFacadeMock.specializedAccessoriesItems = signal(expectedItems);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.dataSource).toEqual(expectedItems);
    });

    it('should bind datasource to stageItems signal when stage type is wiring', () => {
      const expectedItems = [
        {
          id: 'wire-1',
          contentType: SpecializedItemContentType.Assembly,
          description: 'Wiring assembly',
          category: AssemblyCategory.SpecializedWiring as SpecializedCategory,
        },
      ];
      assemblyFacadeMock.specializedWiringItems = signal(expectedItems);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Wiring);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.dataSource).toEqual(expectedItems);
    });

    it('should hide column headers', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.showColumnHeaders).toBe(false);
    });

    it('should use id as the key expression', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.keyExpr).toBe('id');
    });
  });

  describe('stage items signal', () => {
    it('should return accessories items when stage type is accessories', () => {
      assemblyFacadeMock.specializedAccessoriesItems = signal([
        {
          id: 'acc-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Accessory item',
          category: AssemblyCategory.SpecializedAccessories as SpecializedCategory,
        },
      ]);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.stageItems()).toEqual(assemblyFacadeMock.specializedAccessoriesItems());
    });

    it('should return wiring items when stage type is wiring', () => {
      assemblyFacadeMock.specializedWiringItems = signal([
        {
          id: 'wire-1',
          contentType: SpecializedItemContentType.Assembly,
          description: 'Wiring assembly',
          category: AssemblyCategory.SpecializedWiring as SpecializedCategory,
        },
      ]);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Wiring);
      fixture.detectChanges();

      expect(component.stageItems()).toEqual(assemblyFacadeMock.specializedWiringItems());
    });
  });

  describe('onItemSelected', () => {
    it('should dispatch specializedStageItemSelected when an item is selected', () => {
      const item = { id: 'item-1', description: 'Test' } as SpecializedStageItem;

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.onItemSelected({ selectedRowsData: [item] });

      expect(assemblyFacadeMock.specializedStageItemSelected).toHaveBeenCalledWith(item);
    });

    it('should not dispatch when selectedRowsData is empty', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.onItemSelected({ selectedRowsData: [] });

      expect(assemblyFacadeMock.specializedStageItemSelected).not.toHaveBeenCalled();
    });
  });

  describe('onBackClicked', () => {
    it('should reset form when a stage header exists and deselect stage item', () => {
      (assemblyFacadeMock.assemblyNumberOfRuns as WritableSignal<number>).set(3);
      (assemblyFacadeMock.selectedStageHeader as WritableSignal<StageHeader>).set({
        headerKey: 'header-1',
        assemblyHeaderId: 'item-1',
        description: 'Test',
        count: 0,
        length: 0,
        numberOfRuns: 1,
        category: AssemblyCategory.SpecializedAccessories,
        assemblyType: AssemblyType.Count,
        totalPrice: 0,
        totalLabor: 0,
        isEditing: true,
      });

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(5);
      component.numberOfRunsControl.setValue(6, { emitEvent: false });
      component.onBackClicked();

      expect(component.measureForm.controls.count.value).toBeNull();
      expect(component.numberOfRunsControl.value).toBe(6);
      expect(assemblyFacadeMock.numberOfRunsChanged).not.toHaveBeenCalled();
      expect(assemblyFacadeMock.specializedStageItemDeselected).toHaveBeenCalled();
    });

    it('should not reset form when no stage header exists and should deselect stage item', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(5);
      component.onBackClicked();

      expect(component.measureForm.controls.count.value).toBe(5);
      expect(assemblyFacadeMock.specializedStageItemDeselected).toHaveBeenCalled();
    });
  });

  describe('onAddClicked', () => {
    it('should dispatch stageItemAddedToPreview with headerKey when a stage header is selected', () => {
      (assemblyFacadeMock.selectedStageHeader as WritableSignal<StageHeader>).set({
        headerKey: 'header-1',
        assemblyHeaderId: 'item-1',
        description: 'Test',
        count: 0,
        length: 0,
        numberOfRuns: 1,
        category: AssemblyCategory.SpecializedAccessories,
        assemblyType: AssemblyType.Count,
        totalPrice: 0,
        totalLabor: 0,
        isEditing: true,
      });

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.onAddClicked();

      expect(assemblyFacadeMock.stageItemAddedToPreview).toHaveBeenCalledWith('header-1');
    });
  });

  describe('onCountCleared', () => {
    it('should reset count control and dispatch stageCountChanged with undefined', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(10);
      component.onCountCleared();

      expect(component.measureForm.controls.count.value).toBeNull();
      expect(assemblyFacadeMock.stageCountChanged).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onLengthCleared', () => {
    it('should reset length control and dispatch stageLengthChanged with undefined', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.length.setValue(20);
      component.onLengthCleared();

      expect(component.measureForm.controls.length.value).toBeNull();
      expect(assemblyFacadeMock.stageLengthChanged).toHaveBeenCalledWith(undefined);
    });
  });

  describe('form value changes', () => {
    it('should dispatch stageCountChanged when count value changes', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(7);

      expect(assemblyFacadeMock.stageCountChanged).toHaveBeenCalledWith(7);
    });

    it('should dispatch stageLengthChanged when length value changes', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.length.setValue(15);

      expect(assemblyFacadeMock.stageLengthChanged).toHaveBeenCalledWith(15);
    });

    it('should dispatch numberOfRunsChanged when numberOfRuns value changes', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.numberOfRunsControl.setValue(5);

      expect(assemblyFacadeMock.numberOfRunsChanged).toHaveBeenCalledWith(5);
    });
  });

  describe('state value sync', () => {
    it('should sync count form control from assemblyCount$ when stage header key is set', () => {
      const countSubject = new BehaviorSubject<number>(0);
      assemblyFacadeMock.assemblyCount$ = countSubject.asObservable();
      (assemblyFacadeMock.selectedStageHeaderKey as WritableSignal<string>).set('header-1');

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      countSubject.next(42);

      expect(component.measureForm.controls.count.value).toBe(42);
    });

    it('should not sync count form control from assemblyCount$ when no stage header key', () => {
      const countSubject = new BehaviorSubject<number>(0);
      assemblyFacadeMock.assemblyCount$ = countSubject.asObservable();

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      countSubject.next(42);

      expect(component.measureForm.controls.count.value).not.toBe(42);
    });

    it('should sync length form control from assemblyLength$ when stage header key is set', () => {
      const lengthSubject = new BehaviorSubject<number>(0);
      assemblyFacadeMock.assemblyLength$ = lengthSubject.asObservable();
      (assemblyFacadeMock.selectedStageHeaderKey as WritableSignal<string>).set('header-1');

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      lengthSubject.next(99);

      expect(component.measureForm.controls.length.value).toBe(99);
    });

    it('should not sync length form control from assemblyLength$ when no stage header key', () => {
      const lengthSubject = new BehaviorSubject<number>(0);
      assemblyFacadeMock.assemblyLength$ = lengthSubject.asObservable();

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      lengthSubject.next(99);

      expect(component.measureForm.controls.length.value).not.toBe(99);
    });

    it('should initialize number-of-runs control from selectedStageHeader when header is already available', () => {
      const selectedStageHeaderSignal = assemblyFacadeMock.selectedStageHeader as WritableSignal<any>;
      (assemblyFacadeMock.assemblyNumberOfRuns as WritableSignal<number>).set(2);
      selectedStageHeaderSignal.set({ numberOfRuns: 7 });

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.numberOfRunsControl.value).toBe(2);
    });
  });

  describe('form control disabled state', () => {
    it('should disable count control when assembly type is Length', () => {
      (assemblyFacadeMock.assemblyType as WritableSignal<AssemblyType>).set(AssemblyType.Length);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.measureForm.controls.count.disabled).toBe(true);
      expect(component.measureForm.controls.length.enabled).toBe(true);
    });

    it('should disable length control when assembly type is Count', () => {
      (assemblyFacadeMock.assemblyType as WritableSignal<AssemblyType>).set(AssemblyType.Count);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.measureForm.controls.length.disabled).toBe(true);
      expect(component.measureForm.controls.count.enabled).toBe(true);
    });

    it('should enable both controls when assembly type is LengthAndCount', () => {
      (assemblyFacadeMock.assemblyType as WritableSignal<AssemblyType>).set(AssemblyType.LengthAndCount);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.measureForm.controls.count.enabled).toBe(true);
      expect(component.measureForm.controls.length.enabled).toBe(true);
    });

    it('should reset disabled control value when switching assembly type', fakeAsync(() => {
      const assemblyTypeSignal = assemblyFacadeMock.assemblyType as WritableSignal<AssemblyType>;
      assemblyTypeSignal.set(AssemblyType.LengthAndCount);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(10, { emitEvent: false });

      assemblyTypeSignal.set(AssemblyType.Length);
      tick();
      fixture.detectChanges();

      expect(component.measureForm.controls.count.value).toBeNull();
    }));
  });

  describe('isAddDisabled', () => {
    it('should be true when form is invalid (no values entered)', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.isAddDisabled()).toBe(true);
    });

    it('should be false when enabled controls have valid values', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(5);
      component.measureForm.controls.length.setValue(10);

      expect(component.isAddDisabled()).toBe(false);
    });

    it('should be false when disabled control has no value but enabled one does', () => {
      (assemblyFacadeMock.assemblyType as WritableSignal<AssemblyType>).set(AssemblyType.Length);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.length.setValue(10);

      expect(component.isAddDisabled()).toBe(false);
    });
  });

  describe('resetOnStageHeaderChange', () => {
    it('should reset form and use number-of-runs from selected stage header when header key changes', fakeAsync(() => {
      const headerKeySignal = assemblyFacadeMock.selectedStageHeaderKey as WritableSignal<string | undefined>;
      (assemblyFacadeMock.assemblyNumberOfRuns as WritableSignal<number>).set(4);
      (assemblyFacadeMock.selectedStageHeader as WritableSignal<any>).set({ numberOfRuns: 9 });

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(99, { emitEvent: false });
      component.numberOfRunsControl.setValue(2, { emitEvent: false });

      headerKeySignal.set('new-header-key');
      tick();
      fixture.detectChanges();

      expect(component.measureForm.controls.count.value).toBeNull();
      expect(component.numberOfRunsControl.value).toBe(9);
      expect(assemblyFacadeMock.numberOfRunsChanged).toHaveBeenCalledWith(9);
    }));

    it('should reset form and fallback to parallel runs when selectedStageHeader has no numberOfRuns', fakeAsync(() => {
      const headerKeySignal = assemblyFacadeMock.selectedStageHeaderKey as WritableSignal<string | undefined>;
      (assemblyFacadeMock.assemblyNumberOfRuns as WritableSignal<number>).set(4);
      (assemblyFacadeMock.selectedStageHeader as WritableSignal<any>).set(undefined);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(99, { emitEvent: false });
      component.numberOfRunsControl.setValue(2, { emitEvent: false });

      headerKeySignal.set('new-header-key');
      tick();
      fixture.detectChanges();

      expect(component.measureForm.controls.count.value).toBeNull();
      expect(component.numberOfRunsControl.value).toBe(4);
      expect(assemblyFacadeMock.numberOfRunsChanged).toHaveBeenCalledWith(4);
    }));

    it('should fallback to parallel runs when runs control has no previous value', fakeAsync(() => {
      const headerKeySignal = assemblyFacadeMock.selectedStageHeaderKey as WritableSignal<string | undefined>;
      (assemblyFacadeMock.assemblyNumberOfRuns as WritableSignal<number>).set(4);
      (assemblyFacadeMock.selectedStageHeader as WritableSignal<any>).set(undefined);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.numberOfRunsControl.reset(undefined, { emitEvent: false });
      headerKeySignal.set('new-header-key');
      tick();
      fixture.detectChanges();

      expect(component.numberOfRunsControl.value).toBe(4);
      expect(assemblyFacadeMock.numberOfRunsChanged).toHaveBeenCalledWith(4);
    }));
  });

  describe('resetOnAssemblyCategoryChange', () => {
    it('should reset form, restore runs, and deselect stage item when category changes after init', fakeAsync(() => {
      const assemblyCategorySignal = assemblyFacadeMock.assemblyCategory as WritableSignal<
        AssemblyCategory | undefined
      >;
      (assemblyFacadeMock.assemblyNumberOfRuns as WritableSignal<number>).set(6);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(9, { emitEvent: false });
      component.numberOfRunsControl.setValue(2, { emitEvent: false });

      assemblyCategorySignal.set(AssemblyCategory.SpecializedAccessories);
      tick();
      fixture.detectChanges();

      expect(component.measureForm.controls.count.value).toBeNull();
      expect(component.numberOfRunsControl.value).toBe(6);
      expect(assemblyFacadeMock.specializedStageItemDeselected).toHaveBeenCalled();
    }));

    it('should ignore initial assembly category value (skip first emission)', fakeAsync(() => {
      (assemblyFacadeMock.assemblyCategory as WritableSignal<AssemblyCategory | undefined>).set(
        AssemblyCategory.SpecializedAccessories
      );

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();
      tick();

      expect(assemblyFacadeMock.specializedStageItemDeselected).not.toHaveBeenCalled();
    }));
  });

  describe('defaultNumberOfRuns', () => {
    it('should initialize numberOfRunsControl with assemblyParallelRuns value', () => {
      (assemblyFacadeMock.assemblyNumberOfRuns as WritableSignal<number>).set(6);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.numberOfRunsControl.value).toBe(6);
    });
  });

  describe('disabledFormatter', () => {
    it('should return empty string when value is falsy', () => {
      setup();

      expect(component.disabledFormatter.formatter(0)).toBe('');
      expect(component.disabledFormatter.formatter(null)).toBe('');
      expect(component.disabledFormatter.formatter(undefined)).toBe('');
    });

    it('should return value as string when value is truthy', () => {
      setup();

      expect(component.disabledFormatter.formatter(42)).toBe('42');
      expect(component.disabledFormatter.formatter(3.5)).toBe('3.5');
    });
  });

  describe('assemblyCategory', () => {
    it('should return SpecializedAccessories when stage type is Accessories', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.assemblyCategory()).toBe(AssemblyCategory.SpecializedAccessories);
    });

    it('should return SpecializedWiring when stage type is Wiring', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Wiring);
      fixture.detectChanges();

      expect(component.assemblyCategory()).toBe(AssemblyCategory.SpecializedWiring);
    });
  });

  describe('add from library', () => {
    it('should show "Add from Library" button when no stage header is selected', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const button = fixture.debugElement.query(By.css('[data-test-button="addFromLibrary"]'));

      expect(button).toBeTruthy();
    });

    it('should not show "Add from Library" button when a stage header is selected', () => {
      (assemblyFacadeMock.selectedStageHeader as WritableSignal<StageHeader>).set({
        headerKey: 'header-1',
        assemblyHeaderId: 'item-1',
        description: 'Test',
        count: 0,
        length: 0,
        numberOfRuns: 1,
        category: AssemblyCategory.SpecializedAccessories,
        assemblyType: AssemblyType.Count,
        totalPrice: 0,
        totalLabor: 0,
        isEditing: true,
      });

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const button = fixture.debugElement.query(By.css('[data-test-button="addFromLibrary"]'));

      expect(button).toBeFalsy();
    });

    it('should open library search when "Add from Library" is clicked', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.onAddFromLibraryClicked();

      expect(component.isLibrarySearchVisible()).toBe(true);
    });

    it('should render AssemblyItemSearchComponent when library search is visible', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.isLibrarySearchVisible.set(true);
      fixture.detectChanges();

      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(searchComponent).toBeTruthy();
    });

    it('should close library search when closeAssemblyItemSearch is emitted', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      component.isLibrarySearchVisible.set(true);
      fixture.detectChanges();

      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));
      searchComponent.triggerEventHandler('closeAssemblyItemSearch', undefined);
      fixture.detectChanges();

      const searchAfterClose = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(component.isLibrarySearchVisible()).toBe(false);
      expect(searchAfterClose).toBeFalsy();
    });
  });
});
