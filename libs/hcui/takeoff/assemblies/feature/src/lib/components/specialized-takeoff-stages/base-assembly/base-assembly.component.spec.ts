import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule, TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxNumberBoxComponent, DxNumberBoxModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { AssemblyEditorShellComponent } from '../../assembly-editor-shell/assembly-editor-shell.component';
import { BaseAssemblyComponent } from './base-assembly.component';

validateDevExtremeLicense();
describe('BaseAssemblyComponent', () => {
  let component: BaseAssemblyComponent;
  let fixture: ComponentFixture<BaseAssemblyComponent>;

  const assemblyFacadeMock = MockService(AssemblyFacade);

  beforeEach(async () => {
    jest.clearAllMocks();

    // Initialize mocks with minimal default values to satisfy the component's initialization dependencies.
    // These values should not be used for test asssertions. Each test can and should override these values as needed.
    assemblyFacadeMock.assemblyType = signal(undefined);

    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        BaseAssemblyComponent,
        DxNumberBoxModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: AssemblyFacade, useValue: assemblyFacadeMock }],
    })
      .overrideComponent(BaseAssemblyComponent, {
        remove: {
          imports: [HcuiTakeoffCoreFeatureModule, AssemblyEditorShellComponent],
        },
        add: {
          imports: [MockModule(HcuiTakeoffCoreFeatureModule), MockComponent(AssemblyEditorShellComponent)],
        },
      })
      .compileComponents();
  });

  async function createComponent(withDetectChanges = true) {
    fixture = TestBed.createComponent(BaseAssemblyComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('takeoffForm', new FormGroup({}));
    if (withDetectChanges) {
      fixture.detectChanges();
    }
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('measure component', () => {
    const resolveMeasureComponent = () =>
      fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);

    const countControl = new FormControl<number>(undefined);
    const lengthControl = new FormControl<number>(undefined);
    const form = new FormGroup({
      takeoffMeasure: new FormGroup({ count: countControl, length: lengthControl }),
    });

    it('should pass the takeoff form', () => {
      const expectedForm = new FormGroup({});
      createComponent();
      fixture.componentRef.setInput('takeoffForm', expectedForm);
      fixture.detectChanges();

      const measureComponent = resolveMeasureComponent();

      expect(measureComponent.takeoffForm).toBe(expectedForm);
    });

    it('should hide the measure type selector', () => {
      createComponent();

      const measureComponent = resolveMeasureComponent();

      expect(measureComponent.isMeasureTypeVisible).toBe(false);
    });

    it('should disable length input when assembly type is count', () => {
      assemblyFacadeMock.assemblyType = signal(AssemblyType.Count);

      fixture = TestBed.createComponent(BaseAssemblyComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('takeoffForm', form);
      fixture.detectChanges();

      const measureComponent = resolveMeasureComponent();

      expect(measureComponent.isLengthDisabled).toBe(true);
      expect(lengthControl.disabled).toBe(true);
      expect(countControl.disabled).toBe(false);
    });

    it('should disable count input when assembly type is length', () => {
      assemblyFacadeMock.assemblyType = signal(AssemblyType.Length);

      fixture = TestBed.createComponent(BaseAssemblyComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('takeoffForm', form);
      fixture.detectChanges();

      component.assemblyFacade.assemblyType = signal(AssemblyType.Length);
      fixture.detectChanges();

      const measureComponent = resolveMeasureComponent();

      expect(measureComponent.isCountDisabled).toBe(true);
      expect(countControl.disabled).toBe(true);
    });

    it('should NOT disable count or length when assembly type is length and count', () => {
      assemblyFacadeMock.assemblyType = signal(AssemblyType.LengthAndCount);

      fixture = TestBed.createComponent(BaseAssemblyComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('takeoffForm', form);
      fixture.detectChanges();

      component.assemblyFacade.assemblyType = signal(AssemblyType.Length);
      fixture.detectChanges();

      const measureComponent = resolveMeasureComponent();

      expect(measureComponent.isCountDisabled).toBe(false);
      expect(measureComponent.isLengthDisabled).toBe(false);
      expect(lengthControl.disabled).toBe(false);
      expect(countControl.disabled).toBe(false);
    });
  });

  describe('parallel runs', () => {
    const resolveParallelRunsInput = () =>
      fixture.debugElement.query(By.css('[data-test-input="parallelRuns"]')).injector.get(DxNumberBoxComponent);

    const header = {
      headerKey: 'key-1',
      assemblyHeaderId: 'assembly-1',
      description: 'Test header',
      count: 2,
      length: 5,
      numberOfRuns: 1,
      category: AssemblyCategory.SpecializedBase,
      assemblyType: AssemblyType.LengthAndCount,
      totalPrice: 100,
      totalLabor: 50,
      isEditing: false,
      metadata: {
        createdDate: new Date(),
      },
    };

    it('should have minimum value of 1', () => {
      createComponent();

      const parallelRunsInput = resolveParallelRunsInput();

      expect(parallelRunsInput.min).toBe(1);
    });

    it('should have maximum value of 100', () => {
      createComponent();

      const parallelRunsInput = resolveParallelRunsInput();

      expect(parallelRunsInput.max).toBe(100);
    });

    it('should have max length of 3 digits', () => {
      createComponent();

      const parallelRunsInput = resolveParallelRunsInput();

      expect(parallelRunsInput.inputAttr.maxLength).toEqual(3);
    });

    it('should select existing value when editing', () => {
      createComponent();

      const parallelRunsInput = resolveParallelRunsInput();

      expect(parallelRunsInput.inputAttr.onFocus).toBeDefined();
    });

    it('should have a translated label', () => {
      createComponent();

      const label = fixture.debugElement.query(By.css('[data-test-label="parallelRuns"]')).nativeElement;

      expect(label.textContent.trim()).toBe('assembliesTakeoffFeature.baseAssemblyStage.parallelRuns');
    });

    describe('syncing value changes from control to facade', () => {
      it('should call numberOfRunsChanged when form control value changes', () => {
        const facadeSpy = jest.spyOn(assemblyFacadeMock, 'numberOfRunsChanged');
        createComponent();

        component.parallelRunsControl.setValue(5);

        expect(facadeSpy).toHaveBeenCalledWith(5);
      });
    });

    describe('syncing value changes from facade to control', () => {
      it('should update control value when facade value changes', () => {
        const selectedStageHeader = signal(header) as WritableSignal<any>;
        assemblyFacadeMock.selectedStageHeader = selectedStageHeader;
        createComponent();

        selectedStageHeader.set({ ...header, headerKey: 'new-header-key', numberOfRuns: 5 });
        fixture.detectChanges();

        expect(component.parallelRunsControl.value).toBe(5);
      });

      it('should NOT update control value when selectedStageHeader is null', () => {
        const selectedStageHeader = signal(header) as WritableSignal<any>;
        assemblyFacadeMock.selectedStageHeader = selectedStageHeader;
        createComponent();

        selectedStageHeader.set(null);
        fixture.detectChanges();

        expect(component.parallelRunsControl.value).toBe(1); // Unchanged
      });

      it('should NOT update control value when facade value equals current control value', () => {
        const selectedStageHeader = signal(header) as WritableSignal<any>;
        assemblyFacadeMock.selectedStageHeader = selectedStageHeader;
        createComponent();

        const setValueSpy = jest.spyOn(component.parallelRunsControl, 'setValue');

        selectedStageHeader.set({ ...header, numberOfRuns: 1 }); // Same value
        fixture.detectChanges();

        expect(setValueSpy).not.toHaveBeenCalled();
      });
    });

    it('should remove the control from the parent takeoff form when component is destroyed', () => {
      const mockForm = new FormGroup({});
      createComponent(false);
      fixture.componentRef.setInput('takeoffForm', mockForm);
      fixture.detectChanges();

      fixture.destroy();

      expect(mockForm.contains('parallelRuns')).toBe(false);
    });
  });

  describe('measure inputs change handlers', () => {
    const resolveMeasureComponent = () =>
      fixture.debugElement.query(By.directive(TakeoffMeasureComponent)).injector.get(TakeoffMeasureComponent);

    it('should call lengthChanged on the facade when length changes', () => {
      const facadeSpy = jest.spyOn(assemblyFacadeMock, 'lengthChanged');
      assemblyFacadeMock.isBaseAssemblyCreated = signal(false);
      createComponent();

      const measureComponent = resolveMeasureComponent();
      measureComponent.lengthChanged.emit(10);

      expect(facadeSpy).toHaveBeenCalledWith(10);
    });

    it('should call countChanged on the facade when count changes', () => {
      const facadeSpy = jest.spyOn(assemblyFacadeMock, 'countChanged');
      assemblyFacadeMock.isBaseAssemblyCreated = signal(false);
      createComponent();

      const measureComponent = resolveMeasureComponent();
      measureComponent.countChanged.emit(5);

      expect(facadeSpy).toHaveBeenCalledWith(5);
    });

    it('should NOT call lengthChanged on the facade when length changes and base assembly is created', () => {
      const facadeSpy = jest.spyOn(assemblyFacadeMock, 'lengthChanged');
      assemblyFacadeMock.isBaseAssemblyCreated = signal(true);
      createComponent();

      const measureComponent = resolveMeasureComponent();
      measureComponent.lengthChanged.emit(10);

      expect(facadeSpy).not.toHaveBeenCalled();
    });

    it('should NOT call countChanged on the facade when count changes and base assembly is created', () => {
      const facadeSpy = jest.spyOn(assemblyFacadeMock, 'countChanged');
      assemblyFacadeMock.isBaseAssemblyCreated = signal(true);
      createComponent();

      const measureComponent = resolveMeasureComponent();
      measureComponent.countChanged.emit(5);

      expect(facadeSpy).not.toHaveBeenCalled();
    });
  });
});
