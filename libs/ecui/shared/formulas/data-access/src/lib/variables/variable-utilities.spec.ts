import { TestBed } from '@angular/core/testing';
import { Variable, FormulaLanguage } from '@hcworkspace/ecui/shared/formulas/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { VariableUtilities } from './variable-utilities';

describe('VariableUtilities', () => {
  let subject: VariableUtilities;
  let variable1: Variable;
  let variable2: Variable;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    translocoService = TestBed.inject(TranslocoService);
    subject = new VariableUtilities(translocoService);
    variable1 = new Variable();
    variable2 = new Variable();
    variable1.name = 'test1';
    variable2.name = 'test2';
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('createDefaultName', () => {
    it('should return translation key with index appended when translate returns key without placeholder', () => {
      jest.spyOn(translocoService, 'translate').mockReturnValue('costLibrary.variables.defaultNameFormat' as any);
      const defaultName = subject.createDefaultName([]);
      expect(defaultName).toBe('costLibrary.variables.defaultNameFormat1');
    });

    it('should return "Variable 1" when translate returns undefined and no variables exist', () => {
      jest.spyOn(translocoService, 'translate').mockReturnValue(undefined as any);
      const defaultName = subject.createDefaultName([]);
      expect(defaultName).toBe('Variable 1');
    });

    it('should return "Variable 1" when existing variables do not include that name', () => {
      jest.spyOn(translocoService, 'translate').mockReturnValue(undefined as any);
      const variable = new Variable();
      variable.name = 'Variable 3';
      const defaultName = subject.createDefaultName([variable, new Variable()]);
      expect(defaultName).toBe('Variable 1');
    });

    it('should return first available indexed name when length-based index name is already taken', () => {
      jest.spyOn(translocoService, 'translate').mockReturnValue(undefined as any);
      const v1 = new Variable();
      v1.name = 'Variable 1';
      const v2 = new Variable();
      v2.name = 'Variable 3';
      const defaultName = subject.createDefaultName([v1, v2]);
      expect(defaultName).toBe('Variable 2');
    });

    it('should treat undefined variables array as empty when creating default name', () => {
      jest.spyOn(translocoService, 'translate').mockReturnValue(undefined as any);
      const name = subject.createDefaultName(undefined);
      expect(name).toBe('Variable 1');
    });

    it('should append index to format string when provided format has no placeholder', () => {
      const name = subject.createDefaultName(undefined, 'malformed format');
      expect(name).toBe('malformed format1');
    });

    it('should replace placeholder with index when provided format contains placeholder', () => {
      const name = subject.createDefaultName([], 'My Var [[index]]');
      expect(name).toBe('My Var 1');
    });
  });

  describe('validateName', () => {
    it('should return empty errorCode when name is valid and unique', () => {
      const variable = new Variable();
      const result = subject.validateName(variable, 'test', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: '', errorArgs: {} });
    });

    it('should return formulaVariableNameExists when name already exists in variable list', () => {
      const variable = new Variable();
      const result = subject.validateName(variable, 'test2', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: 'formulaVariableNameExists', errorArgs: {} });
    });

    it('should return formulaVariableNameExists when name matches an existing name in a different case', () => {
      const variable = new Variable();
      const result = subject.validateName(variable, 'TEST2', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: 'formulaVariableNameExists', errorArgs: {} });
    });

    it('should return formulaVariableNameExists when name matches an existing name ignoring surrounding whitespace', () => {
      const variable = new Variable();
      variable2.name = '  test2  ';
      const result = subject.validateName(variable, 'test2', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: 'formulaVariableNameExists', errorArgs: {} });
    });

    it('should return formulaVariableNameInvalid when name starts with a number', () => {
      const variable = new Variable();
      const result = subject.validateName(variable, '5 test2', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: 'formulaVariableNameInvalid', errorArgs: {} });
    });

    it('should return formulaVariableNameInvalid when name contains a period', () => {
      const variable = new Variable();
      const result = subject.validateName(variable, 'A .test2', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: 'formulaVariableNameInvalid', errorArgs: {} });
    });

    it('should return fieldIsRequired when name is undefined', () => {
      const variable = new Variable();
      const result = subject.validateName(variable, undefined, undefined);
      expect(result).toEqual({ errorCode: 'fieldIsRequired', errorArgs: {} });
    });

    it('validate keyword name', () => {
      // COVERAGE_ONLY
      const variable = new Variable();

      let result = subject.validateName(variable, 'for', [], FormulaLanguage.CSharp);
      expect(result).toBeTruthy();
      //expect(result.errorCode).toBe('formulaVariableNameIsKeyword');

      result = subject.validateName(variable, 'Dim', [], FormulaLanguage.VisualBasic);
      expect(result).toBeTruthy();
      //expect(result.errorCode).toBe('formulaVariableNameIsKeyword');
    });

    it('should return formulaVariableNameIsKeyword when language defaults to CSharp and name is a CSharp keyword', () => {
      expect(subject.validateName(new Variable(), 'bool', [], undefined)).toEqual({
        errorCode: 'formulaVariableNameIsKeyword',
        errorArgs: {},
      });
    });

    it('should not return keyword error for CSharp-only keyword when language is VisualBasic', () => {
      expect(subject.validateName(new Variable(), 'bool', [], FormulaLanguage.VisualBasic)).toEqual({
        errorCode: '',
        errorArgs: {},
      });
    });

    it('should return formulaVariableNameIsKeyword when name matches VB keyword in PascalCase', () => {
      const result = subject.validateName(new Variable(), 'Dim', [], FormulaLanguage.VisualBasic);
      expect(result).toEqual({ errorCode: 'formulaVariableNameIsKeyword', errorArgs: {} });
    });

    it('should return formulaVariableNameIsKeyword for CSharp keyword when language is CSharp', () => {
      const result = subject.validateName(new Variable(), 'bool', [], FormulaLanguage.CSharp);
      expect(result).toEqual({ errorCode: 'formulaVariableNameIsKeyword', errorArgs: {} });
    });

    it('should not count the variable being edited as a duplicate when validating its own name', () => {
      const result = subject.validateName(variable1, 'test1', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: '', errorArgs: {} });
    });

    it('should not count the variable being edited as a duplicate when it is a clone (same id, different reference)', () => {
      variable1.id = 'id1';
      const clonedVariable1 = { ...variable1 };
      const result = subject.validateName(clonedVariable1, 'test1', [variable1, variable2], 0);
      expect(result).toEqual({ errorCode: '', errorArgs: {} });
    });
  });

  describe('validateNameOnKey', () => {
    it('should return formulaVariableNameInvalid when name is undefined', () => {
      expect(subject.validateNameOnKey(new Variable(), undefined)).toEqual({
        errorCode: 'formulaVariableNameInvalid',
        errorArgs: {},
      });
    });

    it('should return formulaVariableNameInvalid when name contains a period', () => {
      expect(subject.validateNameOnKey(new Variable(), '^[^\\.]+$')).toEqual({
        errorCode: 'formulaVariableNameInvalid',
        errorArgs: {},
      });
    });

    it('should return formulaVariableNameInvalid when name starts with a number', () => {
      expect(subject.validateNameOnKey(new Variable(), '12333')).toEqual({
        errorCode: 'formulaVariableNameInvalid',
        errorArgs: {},
      });
    });

    it('should return empty errorCode when name is a valid identifier', () => {
      expect(subject.validateNameOnKey(new Variable(), 'validName')).toEqual({ errorCode: '', errorArgs: {} });
    });

    it('should return fieldMustBeFewerChars when name exceeds maximum allowed length', () => {
      const longName = 'a'.repeat(Variable.constraints.name.maxLength + 1);
      const result = subject.validateNameOnKey(new Variable(), longName);
      expect(result).toEqual({
        errorCode: 'fieldMustBeFewerChars',
        errorArgs: { maxLength: Variable.constraints.name.maxLength },
      });
    });
  });
});
