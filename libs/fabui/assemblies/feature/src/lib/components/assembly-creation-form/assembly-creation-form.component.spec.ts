jest.mock('@hcworkspace/fabui/shared/common/ui', () => {
  const { Component, Input, Output, EventEmitter, forwardRef } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');
  const { NG_VALUE_ACCESSOR } = jest.requireActual<typeof import('@angular/forms')>('@angular/forms');

  @Component({
    selector: 'fabui-modus-wc-autocomplete',
    standalone: true,
    template: '',
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FabuiModusWCAutocomplete), multi: true }],
  })
  class FabuiModusWCAutocomplete {
    @Input() inputId = '';
    @Input() searchFn: unknown;
    @Input() customLabel = '';
    @Input() placeholder = '';
    @Input() bordered = false;
    @Input() includeClear = false;
    @Output() ngModelChange = new EventEmitter<unknown>();
    writeValue(_v: unknown): void {}
    registerOnChange(_fn: unknown): void {}
    registerOnTouched(_fn: unknown): void {}
  }

  @Component({ selector: 'fabui-test-modus-wc-text', standalone: true, template: '' })
  class FabuiModusWcText {
    @Input() value = '';
    @Input() readOnly = false;
    @Input() disabled = false;
    @Input() maxLength: number | undefined;
    @Input() required = false;
    @Input() bordered = false;
    @Input() placeholder = '';
    @Input() inputId = '';
    @Output() valueChange = new EventEmitter<string>();
  }

  @Component({ selector: 'fabui-test-modus-wc-number', standalone: true, template: '' })
  class FabuiModusWcNumber {
    @Input() value: string | number = '';
    @Input() readOnly = false;
    @Input() disabled = false;
    @Input() min: number | undefined;
    @Input() max: number | undefined;
    @Input() bordered = false;
    @Input() inputId = '';
    @Output() valueChange = new EventEmitter<string>();
  }

  @Component({ selector: 'fabui-test-modus-wc-select', standalone: true, template: '' })
  class FabuiModusWcSelect {
    @Input() value = '';
    @Input() options: unknown[] = [];
    @Input() bordered = false;
    @Input() inputId = '';
    @Input() customLabel = '';
    @Output() valueChange = new EventEmitter<string>();
  }

  return { FabuiModusWCAutocomplete, FabuiModusWcText, FabuiModusWcNumber, FabuiModusWcSelect };
});

jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, Input, Output, EventEmitter } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({ selector: 'fabui-test-modus-wc-text-input', standalone: true, template: '' })
  class ModusWcTextInput {
    @Input() value = '';
    @Input() readOnly = false;
    @Input() disabled = false;
    @Input() maxLength: number | undefined;
    @Input() required = false;
    @Input() bordered = false;
    @Input() placeholder = '';
    @Input() inputId = '';
    @Output() inputChange = new EventEmitter<unknown>();
  }

  @Component({ selector: 'fabui-test-modus-wc-select', standalone: true, template: '' })
  class ModusWcSelect {
    @Input() value = '';
    @Input() disabled = false;
    @Input() options: unknown[] = [];
    @Input() bordered = false;
    @Input() inputId = '';
    @Output() inputChange = new EventEmitter<unknown>();
  }

  @Component({ selector: 'fabui-test-modus-wc-button', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcButton {
    @Input() disabled = false;
    @Input() variant = '';
    @Input() color = '';
    @Input() size = '';
    @Output() buttonClick = new EventEmitter<void>();
  }

  @Component({ selector: 'fabui-test-modus-wc-autocomplete', standalone: true, template: '' })
  class ModusWcAutocomplete {
    @Input() value = '';
    @Input() items: unknown[] = [];
    @Input() bordered = false;
    @Input() includeClear = false;
    @Input() includeSearch = false;
    @Input() showMenuOnFocus = false;
    @Input() debounceMs = 0;
    @Input() placeholder = '';
    @Input() size = '';
    @Input() inputId = '';
    @Output() inputChange = new EventEmitter<unknown>();
    @Output() itemSelect = new EventEmitter<unknown>();
    @Output() clearClick = new EventEmitter<void>();
  }

  @Component({ selector: 'fabui-test-modus-wc-badge', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcBadge {
    @Input() color = '';
    @Input() size = '';
  }

  @Component({ selector: 'fabui-test-modus-wc-chip', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcChip {
    @Input() label = '';
    @Input() variant = '';
    @Input() size = '';
    @Input() showRemove = false;
    @Output() chipRemove = new EventEmitter<unknown>();
  }

  @Component({ selector: 'fabui-test-modus-wc-collapse', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcCollapse {
    @Input() expanded = false;
    @Input() bordered = false;
    @Input() collapseId = '';
    @Output() expandedChange = new EventEmitter<{ expanded: boolean }>();
  }

  @Component({ selector: 'fabui-test-modus-wc-icon', standalone: true, template: '' })
  class ModusWcIcon {
    @Input() name = '';
    @Input() decorative = false;
    @Input() size = '';
  }

  @Component({ selector: 'fabui-test-modus-wc-input-label', standalone: true, template: '' })
  class ModusWcInputLabel {
    @Input() labelText = '';
    @Input() size = '';
  }

  @Component({ selector: 'fabui-test-modus-wc-tooltip', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcTooltip {
    @Input() content = '';
    @Input() position = '';
  }

  return {
    ModusWcAutocomplete,
    ModusWcBadge,
    ModusWcTextInput,
    ModusWcSelect,
    ModusWcButton,
    ModusWcChip,
    ModusWcCollapse,
    ModusWcIcon,
    ModusWcInputLabel,
    ModusWcTooltip,
  };
});

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcNumber, FabuiModusWcSelect, FabuiModusWcText } from '@hcworkspace/fabui/shared/common/ui';
import { AssemblyCreationFormComponent, IAssembly } from './assembly-creation-form.component';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickList } from '@hcworkspace/fabui/shared/picklist/models';
import { Subject, lastValueFrom, of } from 'rxjs';

describe('AssemblyCreationFormComponent', () => {
  let fixture: ComponentFixture<AssemblyCreationFormComponent>;
  let component: AssemblyCreationFormComponent;
  let picklistSubject: Subject<PickList[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    (AssemblyCreationFormComponent as any).projectColorIndices?.clear?.();

    picklistSubject = new Subject<PickList[]>();

    const mockPickListFacade = {
      picklist$: picklistSubject.asObservable(),
      getPickList: jest.fn(),
    };

    const mockWorkPackagesService = {
      getWorkPackagesByProject: jest.fn().mockReturnValue(of({ data: [] })),
    };

    await TestBed.configureTestingModule({
      imports: [
        AssemblyCreationFormComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': {} },
          translocoConfig: { availableLangs: ['en-US'], defaultLang: 'en-US' },
        }),
      ],
      providers: [
        { provide: WorkPackagesService, useValue: mockWorkPackagesService },
        { provide: PickListFacade, useValue: mockPickListFacade },
      ],
    })
      .overrideComponent(AssemblyCreationFormComponent, {
        set: {
          template: `
            <section class="assembly-creation-form" data-testid="assembly-creation-form">
              <div class="assembly-creation-form__row">
              <div class="assembly-creation-form__field assembly-creation-form__field--prefix">
                  <label class="assembly-creation-form__label" for="assembly-prefix-input">Prefix</label>
                  <fabui-test-modus-wc-text
                    inputId="assembly-prefix-input"
                    [value]="prefix()"
                    [maxLength]="10"
                    [required]="true"
                    [readOnly]="isEditMode()"
                    [bordered]="true"
                    placeholder="e.g. L7A2HW"
                    (valueChange)="onPrefixInputChange($event)"
                    data-testid="assembly-prefix"
                  ></fabui-test-modus-wc-text>
                </div>

                <div class="assembly-creation-form__field assembly-creation-form__field--number">
                  <label class="assembly-creation-form__label" for="assembly-number-input">Number</label>
                  <fabui-test-modus-wc-number
                    inputId="assembly-number-input"
                    [value]="number()"
                    [min]="1"
                    [bordered]="true"
                    [readOnly]="isEditMode()"
                    (valueChange)="onNumberValueChange($event)"
                    data-testid="assembly-number"
                  ></fabui-test-modus-wc-number>
                </div>
              </div>

              @if (isEditMode()) {
                <div class="assembly-creation-form__field" data-testid="assembly-status-field">
                  <fabui-test-modus-wc-select
                    inputId="assembly-status-select"
                    [customLabel]="'Status'"
                    [options]="statusOptions()"
                    [value]="status()"
                    [bordered]="true"
                    (valueChange)="onStatusValueChange($event)"
                    data-testid="assembly-status"
                  ></fabui-test-modus-wc-select>
                </div>
              }

              <div class="assembly-creation-form__preview" data-testid="assembly-full-name-preview">
                <span class="assembly-creation-form__preview-label">Full Name</span>
                <span class="assembly-creation-form__preview-chip">{{ fullNamePreview() }}</span>
              </div>

              <div class="assembly-creation-form__actions">
                <fabui-test-modus-wc-button
                  [variant]="'outlined'"
                  [color]="'secondary'"
                  [size]="'md'"
                  (buttonClick)="onCancel()"
                  data-testid="assembly-cancel"
                >
                  Cancel
                </fabui-test-modus-wc-button>

                <fabui-test-modus-wc-button
                  [variant]="'filled'"
                  [color]="'primary'"
                  [size]="'md'"
                  [disabled]="!canSubmit()"
                  (buttonClick)="onSubmit()"
                  data-testid="assembly-submit"
                >
                  {{ isEditMode() ? 'Save Changes' : 'Create & Continue' }}
                </fabui-test-modus-wc-button>
              </div>
            </section>
          `,
          imports: [TranslocoModule, FabuiModusWcText, FabuiModusWcNumber, FabuiModusWcSelect, ModusWcButton],
          providers: [
            {
              provide: TRANSLOCO_SCOPE,
              useValue: { scope: 'assemblies', loader: { 'en-US': () => Promise.resolve({}) } },
              multi: true,
            },
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(AssemblyCreationFormComponent);
    component = fixture.componentInstance;
  });

  it('should pre-populate create mode values from creationDefaults', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('projectId', 'project-1');
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.detectChanges();

    expect(component.prefix()).toBe('SP');
    expect(component.number()).toBe(3);
    expect(component.fullNamePreview()).toBe('SP-003');
  });

  it('should emit prefixChanged when prefix changes after 500ms debounce in create mode', fakeAsync(() => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    const emitSpy = jest.spyOn(component.prefixChanged, 'emit');

    component.onPrefixInputChange('LV');
    tick(400);
    expect(emitSpy).not.toHaveBeenCalled();

    tick(100);
    expect(emitSpy).toHaveBeenCalledWith('LV');
  }));

  it('should keep canCreate false when selectedCount is zero', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 0);
    fixture.detectChanges();

    expect(component.canCreate()).toBe(false);

    const buttons = fixture.debugElement.queryAll(By.directive(ModusWcButton));
    const submitButton = buttons[1].componentInstance as ModusWcButton;
    expect(submitButton.disabled).toBe(true);
  });

  it('should enable the submit button when canCreate is true (HP-2)', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 1);
    fixture.detectChanges();

    expect(component.canCreate()).toBe(true);

    const buttons = fixture.debugElement.queryAll(By.directive(ModusWcButton));
    const submitButton = buttons[1].componentInstance as ModusWcButton;
    expect(submitButton.disabled).toBe(false);
  });

  it('should not contain a color picker input in the form (HP-9)', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    const colorInputs = fixture.debugElement.queryAll(By.css('[type="color"]'));
    expect(colorInputs).toHaveLength(0);
  });

  it('should render edit mode with read-only prefix/number and editable status without debounce emission', fakeAsync(() => {
    fixture.componentRef.setInput('mode', 'edit');
    fixture.componentRef.setInput('existingAssembly', createAssembly({ status: 'fabricated' }));
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    const emitSpy = jest.spyOn(component.prefixChanged, 'emit');

    const prefixInput = fixture.debugElement.query(By.directive(FabuiModusWcText));
    const numberInput = fixture.debugElement.query(By.directive(FabuiModusWcNumber));
    expect((prefixInput.componentInstance as FabuiModusWcText).readOnly).toBe(true);
    expect((numberInput.componentInstance as FabuiModusWcNumber).readOnly).toBe(true);

    const statusSelect = fixture.debugElement.query(By.directive(FabuiModusWcSelect));
    expect(statusSelect).toBeTruthy();

    component.onPrefixInputChange('LV');
    tick(500);
    expect(emitSpy).not.toHaveBeenCalled();
  }));

  it('should emit cancelled when cancel is clicked', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    const cancelSpy = jest.spyOn(component.cancelled, 'emit');
    component.onCancel();

    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit submitted create payload when form is valid', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('projectId', 'project-1');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedParts', [
      createSelectedPart({ guid: 'guid-1', partId: 'part-1' }),
      createSelectedPart({ guid: 'guid-2', partId: 'part-2' }),
    ]);
    fixture.detectChanges();

    const submitSpy = jest.spyOn(component.submitted, 'emit');
    component.onSubmit();

    expect(submitSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        projectId: 'project-1',
        prefix: 'SP',
        number: 3,
        partIds: ['part-1', 'part-2'],
        status: 'none',
        color: expect.stringMatching(/^#[0-9A-Fa-f]{6}$/),
      })
    );
  });

  it('should compute materials, weight, and size from selected parts', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedParts', [
      createSelectedPart({
        guid: 'guid-1',
        rawMaterial: 'PVC',
        weightKg: 12.5,
        bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 2, y: 1, z: 1 } },
      }),
      createSelectedPart({
        guid: 'guid-2',
        rawMaterial: 'PVC',
        weightKg: 7.5,
        bounds: { min: { x: 2, y: 0, z: 0 }, max: { x: 5, y: 2, z: 1.5 } },
      }),
      createSelectedPart({
        guid: 'guid-3',
        rawMaterial: 'Copper',
        weightKg: null,
        bounds: null,
      }),
    ]);
    fixture.detectChanges();

    expect(component.effectiveSelectedCount()).toBe(3);
    expect(component.selectedMaterials()).toEqual(['Copper', 'PVC']);
    expect(component.selectedWeightLabel()).toBe('20.0 kg');
    expect(component.selectedSizeLabel()).toBe('5.00 m x 2.00 m x 1.50 m');
  });

  it('should remove a material from selectedMaterials via onMaterialRemoved', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedParts', [
      createSelectedPart({ guid: 'guid-1', rawMaterial: 'PVC' }),
      createSelectedPart({ guid: 'guid-2', rawMaterial: 'Copper' }),
    ]);
    fixture.detectChanges();

    expect(component.selectedMaterials()).toEqual(['Copper', 'PVC']);

    component.onMaterialRemoved('PVC');
    fixture.detectChanges();

    expect(component.selectedMaterials()).toEqual(['Copper']);
  });

  it('should add a catalog material via onAddFromCatalog', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 1 });
    fixture.componentRef.setInput('selectedParts', [createSelectedPart({ guid: 'guid-1', rawMaterial: 'PVC' })]);
    fixture.detectChanges();

    expect(component.selectedMaterials()).toEqual(['PVC']);

    component.onAddFromCatalog('Carbon');
    fixture.detectChanges();

    expect(component.selectedMaterials()).toEqual(['Carbon', 'PVC']);
  });

  it('should not add the same catalog material twice via onAddFromCatalog', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 1 });
    fixture.componentRef.setInput('selectedParts', [createSelectedPart({ guid: 'guid-1', rawMaterial: 'PVC' })]);
    fixture.detectChanges();

    component.onAddFromCatalog('Carbon');
    component.onAddFromCatalog('Carbon');
    fixture.detectChanges();

    expect(component.selectedMaterials().filter((m) => m === 'Carbon')).toHaveLength(1);
  });

  it('should exclude active materials from availableToAdd', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 1 });
    fixture.componentRef.setInput('selectedParts', [createSelectedPart({ guid: 'guid-1', rawMaterial: 'PVC' })]);
    fixture.detectChanges();

    expect(component.availableToAdd()).not.toContain('PVC');
    expect(component.availableToAdd()).toContain('Carbon');
  });

  it('should toggle showAddPicker via toggleAddPicker', () => {
    fixture.detectChanges();

    expect(component.showAddPicker()).toBe(false);
    component.toggleAddPicker();
    expect(component.showAddPicker()).toBe(true);
    component.toggleAddPicker();
    expect(component.showAddPicker()).toBe(false);
  });

  it('should emit selectedPartRemoved when a selected part is removed', () => {
    const emitSpy = jest.spyOn(component.selectedPartRemoved, 'emit');

    component.onRemoveSelectedPart(createSelectedPart({ modelId: 'model-9', guid: 'guid-9' }));

    expect(emitSpy).toHaveBeenCalledWith({ modelId: 'model-9', guid: 'guid-9' });
  });

  it('should not emit submit when form is invalid', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: '', nextNumber: 0 });
    fixture.componentRef.setInput('selectedCount', 0);
    fixture.detectChanges();

    const submitSpy = jest.spyOn(component.submitted, 'emit');
    component.onSubmit();

    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('should emit patch payload in edit mode submit', () => {
    fixture.componentRef.setInput('mode', 'edit');
    fixture.componentRef.setInput('existingAssembly', createAssembly({ status: 'ready-for-fabrication' }));
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    const submitSpy = jest.spyOn(component.submitted, 'emit');
    component.onStatusValueChange('fabricated');
    component.onSubmit();

    expect(submitSpy).toHaveBeenCalledWith({
      operations: [{ op: 'replace', path: '/status', value: 'fabricated' }],
    });
  });

  it('should clear create form values when creationDefaults is null', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    fixture.componentRef.setInput('creationDefaults', null);
    fixture.detectChanges();

    expect(component.prefix()).toBe('');
    expect(component.number()).toBe(0);
    expect(component.status()).toBe('none');
  });

  it('should clear edit form values when existingAssembly is null', () => {
    fixture.componentRef.setInput('mode', 'edit');
    fixture.componentRef.setInput('existingAssembly', createAssembly());
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    fixture.componentRef.setInput('existingAssembly', null);
    fixture.detectChanges();

    expect(component.prefix()).toBe('');
    expect(component.number()).toBe(0);
    expect(component.status()).toBe('none');
  });

  it('should update status when onStatusValueChange is called', () => {
    fixture.componentRef.setInput('mode', 'edit');
    fixture.componentRef.setInput('existingAssembly', createAssembly({ status: 'fabricated' }));
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    component.onStatusValueChange('shipped');

    expect(component.status()).toBe('shipped');
  });

  it('should derive statusOptions from the assemblyStatus picklist', () => {
    picklistSubject.next([
      {
        name: 'assemblyStatus',
        items: [
          { value: 'none', label: 'None' },
          { value: 'fabricated', label: 'Fabricated' },
        ],
      },
    ]);

    expect(component.statusOptions()).toEqual([
      { value: 'none', label: 'None' },
      { value: 'fabricated', label: 'Fabricated' },
    ]);
  });

  it('should return empty statusOptions when picklist has not loaded', () => {
    expect(component.statusOptions()).toEqual([]);
  });

  it('should mark invalid prefix when it contains dash', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    component.onPrefixInputChange('BAD-PREFIX');

    expect(component.isPrefixValid()).toBe(false);
    expect(component.canSubmit()).toBe(false);
  });

  it('should update prefix signal when onPrefixInputChange is called with a string', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    component.onPrefixInputChange('NEWVAL');
    expect(component.prefix()).toBe('NEWVAL');

    component.onPrefixInputChange('');
    expect(component.prefix()).toBe('');
  });

  it('should update number signal when onNumberValueChange is called', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    component.onNumberValueChange('7');
    expect(component.number()).toBe(7);

    component.onNumberValueChange('0');
    expect(component.number()).toBe(0);

    component.onNumberValueChange('');
    expect(component.number()).toBe(0);
  });

  it('should allow digits and navigation keys in onNumberKeyDown', () => {
    const allowed = [
      '1',
      '9',
      '0',
      'Backspace',
      'Delete',
      'Tab',
      'Escape',
      'Enter',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
    ];
    for (const key of allowed) {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });
      component.onNumberKeyDown(event);
      expect(event.defaultPrevented).toBe(false);
    }
  });

  it('should block non-numeric characters in onNumberKeyDown', () => {
    const blocked = ['a', 'f', '.', ',', '-', '+', ' ', 'e', 'E'];
    for (const key of blocked) {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });
      component.onNumberKeyDown(event);
      expect(event.defaultPrevented).toBe(true);
    }
  });

  it('should allow modifier key combos in onNumberKeyDown', () => {
    const event = new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, cancelable: true });
    component.onNumberKeyDown(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('should cycle colors with default key when projectId is empty', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('projectId', '');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 1 });
    fixture.componentRef.setInput('selectedCount', 2);
    fixture.detectChanges();

    const submitSpy = jest.spyOn(component.submitted, 'emit');

    component.onSubmit();
    component.onSubmit();

    expect(submitSpy.mock.calls[0][0]).toEqual(expect.objectContaining({ color: '#E63946' }));
    expect(submitSpy.mock.calls[1][0]).toEqual(expect.objectContaining({ color: '#2196F3' }));
  });

  it('should initialize selectedWorkPackage as null', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.detectChanges();

    expect(component.selectedWorkPackage()).toBeNull();
  });

  it('should include workPackageId in create submit payload when set', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('projectId', 'project-1');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedParts', [createSelectedPart()]);
    fixture.detectChanges();

    component.selectedWorkPackage.set({ id: 'wp-123', name: 'WP-123' });

    const submitSpy = jest.spyOn(component.submitted, 'emit');
    component.onSubmit();

    expect(submitSpy).toHaveBeenCalledWith(expect.objectContaining({ workPackageId: 'wp-123' }));
  });

  it('should omit workPackageId from create submit payload when empty', () => {
    fixture.componentRef.setInput('mode', 'create');
    fixture.componentRef.setInput('projectId', 'project-1');
    fixture.componentRef.setInput('creationDefaults', { prefix: 'SP', nextNumber: 3 });
    fixture.componentRef.setInput('selectedParts', [createSelectedPart()]);
    fixture.detectChanges();

    const submitSpy = jest.spyOn(component.submitted, 'emit');
    component.onSubmit();

    const payload = submitSpy.mock.calls[0][0] as Record<string, unknown>;
    expect(payload['workPackageId']).toBeUndefined();
  });

  it('should toggle selectionExpanded on toggleSelection', () => {
    fixture.detectChanges();

    expect(component.selectionExpanded()).toBe(true);

    component.toggleSelection();
    expect(component.selectionExpanded()).toBe(false);

    component.toggleSelection();
    expect(component.selectionExpanded()).toBe(true);
  });

  it('should toggle materialsExpanded on toggleMaterials', () => {
    fixture.detectChanges();

    expect(component.materialsExpanded()).toBe(true);

    component.toggleMaterials();
    expect(component.materialsExpanded()).toBe(false);

    component.toggleMaterials();
    expect(component.materialsExpanded()).toBe(true);
  });

  it('should return a no-op function from workPackageSearchFn when projectId is empty', async () => {
    fixture.componentRef.setInput('projectId', '');
    fixture.detectChanges();

    const searchFn = component.workPackageSearchFn();
    const items = await lastValueFrom(searchFn());

    expect(items).toEqual([]);
  });

  it('should return dash for selectedWeightLabel when all parts have null weight', () => {
    fixture.componentRef.setInput('selectedParts', [createSelectedPart({ guid: 'g1', weightKg: null })]);
    fixture.detectChanges();

    expect(component.selectedWeightLabel()).toBe('—');
  });

  it('should return dash for selectedSizeLabel when all parts have null bounds', () => {
    fixture.componentRef.setInput('selectedParts', [createSelectedPart({ guid: 'g1', bounds: null })]);
    fixture.detectChanges();

    expect(component.selectedSizeLabel()).toBe('—');
  });

  it('should restore a previously removed material when onAddFromCatalog is called', () => {
    fixture.componentRef.setInput('selectedParts', [createSelectedPart({ guid: 'g1', rawMaterial: 'PVC' })]);
    fixture.detectChanges();

    component.onMaterialRemoved('PVC');
    expect(component.selectedMaterials()).not.toContain('PVC');

    component.onAddFromCatalog('PVC');
    fixture.detectChanges();

    expect(component.selectedMaterials()).toContain('PVC');
  });
});

function createAssembly(overrides: Partial<IAssembly> = {}): IAssembly {
  return {
    prefix: 'SP',
    number: 2,
    status: 'fabricated',
    ...overrides,
  };
}

function createSelectedPart(
  overrides: Partial<{
    modelId: string;
    guid: string;
    title: string;
    partTypeLabel: string;
    partIdLabel: string;
    rawMaterial: string | null;
    sizeLabel: string | null;
    lengthLabel: string | null;
    weightKg: number | null;
    bounds: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | null;
  }> = {}
) {
  return {
    modelId: 'model-1',
    guid: 'guid-1',
    partId: 'part-1',
    title: 'Pipe',
    partTypeLabel: 'Pipe',
    partIdLabel: '#100',
    rawMaterial: 'Steel',
    sizeLabel: '600 mm',
    lengthLabel: '2400 mm',
    weightKg: 5,
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } },
    ...overrides,
  };
}
