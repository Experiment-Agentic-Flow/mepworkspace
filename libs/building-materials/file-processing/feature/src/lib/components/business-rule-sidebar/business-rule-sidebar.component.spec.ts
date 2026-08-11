import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRuleSidebarComponent } from './business-rule-sidebar.component';
import { INPUT_MODE, SIDEBAR_MODE } from '@hcworkspace/building-materials/file-processing/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DxTextAreaModule } from 'devextreme-angular';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { of } from 'rxjs';

describe('BusinessRuleSidebarComponent', () => {
  let component: BusinessRuleSidebarComponent;
  let fixture: ComponentFixture<BusinessRuleSidebarComponent>;
  let facadeMock: jest.Mocked<Partial<FileProcessingFacade>>;

  beforeEach(async () => {
    facadeMock = {
      isFormulaValidating$: of(false),
      isFormulaValid$: of(false),
      formulaValidationError$: of(null),
      validateFormula: jest.fn(),
      resetFormulaValidation: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [BusinessRuleSidebarComponent, FormsModule, DxTextAreaModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: FileProcessingFacade, useValue: facadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(BusinessRuleSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('default state', () => {
    it('should have isOpen as false by default', () => {
      expect(component.isOpen()).toBe(false);
    });

    it('should have mode as create by default', () => {
      expect(component.mode()).toBe(SIDEBAR_MODE.CREATE);
    });

    it('should have inputMode as natural by default', () => {
      expect(component.inputMode()).toBe(INPUT_MODE.NATURAL);
    });

    it('should have empty targetField by default', () => {
      expect(component.targetField()).toBe('');
    });

    it('should have empty sourceFields by default', () => {
      expect(component.sourceFields()).toEqual([]);
    });

    it('should have existingFormula as null by default', () => {
      expect(component.existingFormula()).toBeNull();
    });

    it('should have existingDescription as null by default', () => {
      expect(component.existingDescription()).toBeNull();
    });

    it('should have empty descriptionInput by default', () => {
      expect(component.descriptionInput()).toBe('');
    });

    it('should have empty formulaInput by default', () => {
      expect(component.formulaInput()).toBe('');
    });

    it('should have isValidating as false by default', () => {
      expect(component.isValidating()).toBe(false);
    });

    it('should have isValid as false by default', () => {
      expect(component.isValid()).toBe(false);
    });

    it('should have validationError as null by default', () => {
      expect(component.validationError()).toBeNull();
    });
  });

  describe('title computed', () => {
    it('should return "Create New Business Rule" in create mode', () => {
      fixture.componentRef.setInput('mode', SIDEBAR_MODE.CREATE);
      fixture.detectChanges();
      expect(component.title()).toBe('Create New Business Rule');
    });

    it('should return "Edit Business Rule" in edit mode', () => {
      fixture.componentRef.setInput('mode', SIDEBAR_MODE.EDIT);
      fixture.detectChanges();
      expect(component.title()).toBe('Edit Business Rule');
    });
  });

  describe('sourceFieldNames computed', () => {
    it('should return empty array when no source fields', () => {
      expect(component.sourceFieldNames()).toEqual([]);
    });

    it('should return field names from source fields', () => {
      fixture.componentRef.setInput('sourceFields', [
        { name: 'Field1', sampleValues: [] },
        { name: 'Field2', sampleValues: [] },
      ]);
      fixture.detectChanges();
      expect(component.sourceFieldNames()).toEqual(['Field1', 'Field2']);
    });
  });

  describe('currentFormula computed', () => {
    it('should return generatedExpression in natural mode', () => {
      component.setInputMode(INPUT_MODE.NATURAL);
      component.generatedExpression.set('CONCAT([A], [B])');
      expect(component.currentFormula()).toBe('CONCAT([A], [B])');
    });

    it('should return formulaInput in advanced mode', () => {
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');
      expect(component.currentFormula()).toBe('TRIM([Field])');
    });
  });

  describe('formulaDiffersFromExisting computed', () => {
    it('should return true when current formula is null', () => {
      component.generatedExpression.set(null);
      expect(component.formulaDiffersFromExisting()).toBe(true);
    });

    it('should return true when existing formula is null', () => {
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');
      expect(component.formulaDiffersFromExisting()).toBe(true);
    });

    it('should return false when formulas are the same', () => {
      fixture.componentRef.setInput('existingFormula', 'TRIM([Field])');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');
      expect(component.formulaDiffersFromExisting()).toBe(false);
    });

    it('should return false when formulas are the same with whitespace differences', () => {
      fixture.componentRef.setInput('existingFormula', '  TRIM([Field])  ');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');
      expect(component.formulaDiffersFromExisting()).toBe(false);
    });

    it('should return true when formulas differ', () => {
      fixture.componentRef.setInput('existingFormula', 'TRIM([Field])');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('UPPER([Field])');
      expect(component.formulaDiffersFromExisting()).toBe(true);
    });
  });

  describe('isSubmitDisabled computed', () => {
    it('should be disabled when formula is empty', () => {
      component.formulaInput.set('');
      component.generatedExpression.set(null);
      expect(component.isSubmitDisabled()).toBe(true);
    });

    it('should be disabled when formula is not valid (default isValid is false)', () => {
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');
      expect(component.isSubmitDisabled()).toBe(true);
    });
  });

  describe('isSaveAsNewDisabled computed', () => {
    it('should be disabled when submit is disabled', () => {
      component.formulaInput.set('');
      expect(component.isSaveAsNewDisabled()).toBe(true);
    });

    it('should be disabled when formula does not differ from existing', () => {
      fixture.componentRef.setInput('existingFormula', 'TRIM([Field])');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');
      expect(component.isSaveAsNewDisabled()).toBe(true);
    });
  });

  describe('setInputMode', () => {
    it('should set input mode to natural', () => {
      component.setInputMode(INPUT_MODE.ADVANCED);
      expect(component.inputMode()).toBe(INPUT_MODE.ADVANCED);

      component.setInputMode(INPUT_MODE.NATURAL);
      expect(component.inputMode()).toBe(INPUT_MODE.NATURAL);
    });

    it('should set input mode to advanced', () => {
      component.setInputMode(INPUT_MODE.ADVANCED);
      expect(component.inputMode()).toBe(INPUT_MODE.ADVANCED);
    });

    it('should call facade.resetFormulaValidation when changing mode', () => {
      component.setInputMode(INPUT_MODE.ADVANCED);
      expect(facadeMock.resetFormulaValidation).toHaveBeenCalled();
    });
  });

  describe('onFormulaKeyDown', () => {
    it('should prevent default and stop propagation on Enter key', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      const preventDefaultSpy = jest.spyOn(keyboardEvent, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(keyboardEvent, 'stopPropagation');

      Object.defineProperty(keyboardEvent, 'target', {
        value: { value: 'TRIM([Field])' },
        writable: false,
      });

      component.onFormulaKeyDown({ event: keyboardEvent });

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
    });

    it('should set formulaInput from event target value', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      Object.defineProperty(keyboardEvent, 'target', {
        value: { value: 'TRIM([Field])' },
        writable: false,
      });

      component.onFormulaKeyDown({ event: keyboardEvent });

      expect(component.formulaInput()).toBe('TRIM([Field])');
    });

    it('should call facade.validateFormula on Enter key', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      Object.defineProperty(keyboardEvent, 'target', {
        value: { value: 'TRIM([Field])' },
        writable: false,
      });

      component.onFormulaKeyDown({ event: keyboardEvent });

      expect(facadeMock.validateFormula).toHaveBeenCalledWith('TRIM([Field])', []);
    });

    it('should include source field names in validation call', () => {
      fixture.componentRef.setInput('sourceFields', [
        { name: 'Field1', sampleValues: [] },
        { name: 'Field2', sampleValues: [] },
      ]);
      fixture.detectChanges();

      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      Object.defineProperty(keyboardEvent, 'target', {
        value: { value: 'CONCAT([Field1], [Field2])' },
        writable: false,
      });

      component.onFormulaKeyDown({ event: keyboardEvent });

      expect(facadeMock.validateFormula).toHaveBeenCalledWith('CONCAT([Field1], [Field2])', ['Field1', 'Field2']);
    });

    it('should not validate empty formula', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      Object.defineProperty(keyboardEvent, 'target', {
        value: { value: '   ' },
        writable: false,
      });

      component.onFormulaKeyDown({ event: keyboardEvent });

      expect(facadeMock.validateFormula).not.toHaveBeenCalled();
    });

    it('should do nothing on non-Enter key', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Tab' });
      const preventDefaultSpy = jest.spyOn(keyboardEvent, 'preventDefault');

      component.onFormulaKeyDown({ event: keyboardEvent });

      expect(preventDefaultSpy).not.toHaveBeenCalled();
      expect(facadeMock.validateFormula).not.toHaveBeenCalled();
    });
  });

  describe('onDescriptionKeyDown', () => {
    it('should prevent default and stop propagation on Enter key', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      const preventDefaultSpy = jest.spyOn(keyboardEvent, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(keyboardEvent, 'stopPropagation');

      Object.defineProperty(keyboardEvent, 'target', {
        value: { value: 'Concatenate two fields' },
        writable: false,
      });

      component.onDescriptionKeyDown({ event: keyboardEvent });

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
    });

    it('should set descriptionInput from event target value', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      Object.defineProperty(keyboardEvent, 'target', {
        value: { value: 'Concatenate two fields' },
        writable: false,
      });

      component.onDescriptionKeyDown({ event: keyboardEvent });

      expect(component.descriptionInput()).toBe('Concatenate two fields');
    });

    it('should do nothing on non-Enter key', () => {
      const keyboardEvent = new KeyboardEvent('keydown', { key: 'Tab' });
      const preventDefaultSpy = jest.spyOn(keyboardEvent, 'preventDefault');

      component.onDescriptionKeyDown({ event: keyboardEvent });

      expect(preventDefaultSpy).not.toHaveBeenCalled();
    });
  });

  describe('generateExpression', () => {
    it('should not do anything if description is empty', () => {
      component.descriptionInput.set('');
      component.generateExpression();
      // No error thrown, method exits early
      expect(true).toBe(true);
    });

    it('should not do anything if description is whitespace only', () => {
      component.descriptionInput.set('   ');
      component.generateExpression();
      // No error thrown, method exits early
      expect(true).toBe(true);
    });

    it('should be callable with non-empty description', () => {
      component.descriptionInput.set('Test description');
      expect(() => component.generateExpression()).not.toThrow();
    });
  });

  describe('onClose', () => {
    it('should emit close event', () => {
      const closeSpy = jest.fn();
      component.close.subscribe(closeSpy);

      component.onClose();

      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('onCreate', () => {
    it('should emit submit event with correct data in natural mode', () => {
      const submitSpy = jest.fn();
      component.submit.subscribe(submitSpy);

      fixture.componentRef.setInput('targetField', 'TestField');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.NATURAL);
      component.generatedExpression.set('CONCAT([A], [B])');
      component.descriptionInput.set('Combine A and B');

      component.onCreate();

      expect(submitSpy).toHaveBeenCalledWith({
        targetField: 'TestField',
        formula: 'CONCAT([A], [B])',
        description: 'Combine A and B',
        saveAsNew: false,
      });
    });

    it('should emit submit event with correct data in advanced mode', () => {
      const submitSpy = jest.fn();
      component.submit.subscribe(submitSpy);

      fixture.componentRef.setInput('targetField', 'TestField');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');

      component.onCreate();

      expect(submitSpy).toHaveBeenCalledWith({
        targetField: 'TestField',
        formula: 'TRIM([Field])',
        description: null,
        saveAsNew: false,
      });
    });
  });

  describe('onSaveAsNew', () => {
    it('should emit submit event with saveAsNew true', () => {
      const submitSpy = jest.fn();
      component.submit.subscribe(submitSpy);

      fixture.componentRef.setInput('targetField', 'TestField');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');

      component.onSaveAsNew();

      expect(submitSpy).toHaveBeenCalledWith({
        targetField: 'TestField',
        formula: 'TRIM([Field])',
        description: null,
        saveAsNew: true,
      });
    });
  });

  describe('onUpdate', () => {
    it('should emit submit event with saveAsNew false', () => {
      const submitSpy = jest.fn();
      component.submit.subscribe(submitSpy);

      fixture.componentRef.setInput('targetField', 'TestField');
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);
      component.formulaInput.set('TRIM([Field])');

      component.onUpdate();

      expect(submitSpy).toHaveBeenCalledWith({
        targetField: 'TestField',
        formula: 'TRIM([Field])',
        description: null,
        saveAsNew: false,
      });
    });
  });

  describe('body overflow management', () => {
    it('should set body overflow to hidden when sidebar opens', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should restore body overflow when sidebar closes', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      expect(document.body.style.overflow).toBe('hidden');

      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(document.body.style.overflow).toBe('');
    });

    it('should restore body overflow on ngOnDestroy', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      expect(document.body.style.overflow).toBe('hidden');

      component.ngOnDestroy();

      expect(document.body.style.overflow).toBe('');
    });
  });

  describe('edit mode initialization', () => {
    it('should populate formulaInput with existing formula in edit mode', () => {
      fixture.componentRef.setInput('existingFormula', 'TRIM([Field])');
      fixture.componentRef.setInput('mode', SIDEBAR_MODE.EDIT);
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      expect(component.formulaInput()).toBe('TRIM([Field])');
    });

    it('should populate descriptionInput with existing description in edit mode', () => {
      fixture.componentRef.setInput('existingDescription', 'My description');
      fixture.componentRef.setInput('mode', SIDEBAR_MODE.EDIT);
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      expect(component.descriptionInput()).toBe('My description');
    });

    it('should not populate inputs in create mode', () => {
      fixture.componentRef.setInput('existingFormula', 'TRIM([Field])');
      fixture.componentRef.setInput('existingDescription', 'My description');
      fixture.componentRef.setInput('mode', SIDEBAR_MODE.CREATE);
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      expect(component.formulaInput()).toBe('');
      expect(component.descriptionInput()).toBe('');
    });
  });

  describe('state reset when closed', () => {
    it('should reset inputMode to natural when closed', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      component.setInputMode(INPUT_MODE.ADVANCED);

      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.inputMode()).toBe(INPUT_MODE.NATURAL);
    });

    it('should reset descriptionInput when closed', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      component.descriptionInput.set('Test description');

      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.descriptionInput()).toBe('');
    });

    it('should reset formulaInput when closed', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      component.formulaInput.set('TRIM([Field])');

      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.formulaInput()).toBe('');
    });

    it('should reset generatedExpression when closed', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      component.generatedExpression.set('Generated formula');

      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.generatedExpression()).toBeNull();
    });

    it('should reset generatedSummary when closed', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      component.generatedSummary.set('Generated summary');

      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.generatedSummary()).toBeNull();
    });

    it('should call facade.resetFormulaValidation when closed', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();
      facadeMock.resetFormulaValidation!.mockClear();

      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(facadeMock.resetFormulaValidation).toHaveBeenCalled();
    });
  });

  describe('toSignal integration with facade', () => {
    it('should reflect isFormulaValidating$ from facade', async () => {
      TestBed.resetTestingModule();
      const validatingFacadeMock = {
        isFormulaValidating$: of(true),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [BusinessRuleSidebarComponent, FormsModule, DxTextAreaModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [{ provide: FileProcessingFacade, useValue: validatingFacadeMock }],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRuleSidebarComponent);
      testFixture.detectChanges();

      expect(testFixture.componentInstance.isValidating()).toBe(true);
    });

    it('should reflect isFormulaValid$ from facade', async () => {
      TestBed.resetTestingModule();
      const validFacadeMock = {
        isFormulaValidating$: of(false),
        isFormulaValid$: of(true),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [BusinessRuleSidebarComponent, FormsModule, DxTextAreaModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [{ provide: FileProcessingFacade, useValue: validFacadeMock }],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRuleSidebarComponent);
      testFixture.detectChanges();

      expect(testFixture.componentInstance.isValid()).toBe(true);
    });

    it('should reflect formulaValidationError$ from facade', async () => {
      TestBed.resetTestingModule();
      const errorFacadeMock = {
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of('Invalid syntax'),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [BusinessRuleSidebarComponent, FormsModule, DxTextAreaModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [{ provide: FileProcessingFacade, useValue: errorFacadeMock }],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRuleSidebarComponent);
      testFixture.detectChanges();

      expect(testFixture.componentInstance.validationError()).toBe('Invalid syntax');
    });
  });

  describe('isSubmitDisabled with valid formula', () => {
    it('should be enabled when formula exists and is valid', async () => {
      TestBed.resetTestingModule();
      const validFacadeMock = {
        isFormulaValidating$: of(false),
        isFormulaValid$: of(true),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [BusinessRuleSidebarComponent, FormsModule, DxTextAreaModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [{ provide: FileProcessingFacade, useValue: validFacadeMock }],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRuleSidebarComponent);
      testFixture.detectChanges();
      testFixture.componentInstance.setInputMode(INPUT_MODE.ADVANCED);
      testFixture.componentInstance.formulaInput.set('TRIM([Field])');

      expect(testFixture.componentInstance.isSubmitDisabled()).toBe(false);
    });

    it('should be disabled while validating even if previously valid', async () => {
      TestBed.resetTestingModule();
      const validatingFacadeMock = {
        isFormulaValidating$: of(true),
        isFormulaValid$: of(true),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [BusinessRuleSidebarComponent, FormsModule, DxTextAreaModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [{ provide: FileProcessingFacade, useValue: validatingFacadeMock }],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRuleSidebarComponent);
      testFixture.detectChanges();
      testFixture.componentInstance.setInputMode(INPUT_MODE.ADVANCED);
      testFixture.componentInstance.formulaInput.set('TRIM([Field])');

      expect(testFixture.componentInstance.isSubmitDisabled()).toBe(true);
    });
  });

  describe('isSaveAsNewDisabled with valid differing formula', () => {
    it('should be enabled when formula differs and is valid', async () => {
      TestBed.resetTestingModule();
      const validFacadeMock = {
        isFormulaValidating$: of(false),
        isFormulaValid$: of(true),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };

      await TestBed.configureTestingModule({
        imports: [BusinessRuleSidebarComponent, FormsModule, DxTextAreaModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [{ provide: FileProcessingFacade, useValue: validFacadeMock }],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRuleSidebarComponent);
      testFixture.componentRef.setInput('existingFormula', 'TRIM([Field])');
      testFixture.detectChanges();
      testFixture.componentInstance.setInputMode(INPUT_MODE.ADVANCED);
      testFixture.componentInstance.formulaInput.set('UPPER([Field])');

      expect(testFixture.componentInstance.isSaveAsNewDisabled()).toBe(false);
    });
  });
});
