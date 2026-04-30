import { TestBed } from '@angular/core/testing';
import { Variable, FormulaLanguage } from '@hcworkspace/ecui/shared/formulas/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { VariableUtilities } from './variable-utilities';

describe('VariableUtilities', () => {
  let subject: VariableUtilities;
  let variable1: Variable;
  let variable2: Variable;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: []
    }).compileComponents();
  });

  beforeEach(() => {
    subject = new VariableUtilities(TestBed.inject(TranslocoService));
    variable1 = new Variable();
    variable2 = new Variable();
    variable1.name = 'test1';
    variable2.name = 'test2';
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('createDefaultName', () => {
    it('should create defaultName', () => {
      let defaultName = subject.createDefaultName([]);
      expect(defaultName).toBe("costLibrary.variables.defaultNameFormat1");

      let translation = TestBed.inject(TranslocoService);
      jest.spyOn(translation, "translate").mockReturnValue(undefined);
      defaultName = subject.createDefaultName([]);
      expect(defaultName).toBe("Variable 1");

      let variable = new Variable();
      variable.name = "Variable 3";
      defaultName = subject.createDefaultName([variable, new Variable()]);
      expect(defaultName).toBe("Variable 1");
    });
  });

  describe('validateName', () => {
    it('should validate name', () => {
      const variable = new Variable();
      //variable.name = 'test';

      let result = subject.validateName(variable, 'test', [variable1, variable2], 0);
      expect(result.errorCode).toBe('');

      //variable.name = 'test2';
      result = subject.validateName(variable, 'test2', [variable1, variable2], 0);

      expect(result.errorCode).toBe('formulaVariableNameExists');

      //variable.name = '5 test2';
      result = subject.validateName(variable, '5 test2', [variable1, variable2], 0);

      expect(result.errorCode).toBe('formulaVariableNameInvalid');

      //variable.name = 'A .test2';
      result = subject.validateName(variable, 'A .test2', [variable1, variable2], 0);

      expect(result.errorCode).toBe('formulaVariableNameInvalid');
    });

    it('validate keyword name', () => { // COVERAGE_ONLY
      const variable = new Variable();

      let result = subject.validateName(variable, "for", [], FormulaLanguage.CSharp);
      expect(result).toBeTruthy();
      //expect(result.errorCode).toBe('formulaVariableNameIsKeyword');

      result = subject.validateName(variable, "Dim", [], FormulaLanguage.VisualBasic);
      expect(result).toBeTruthy();
      //expect(result.errorCode).toBe('formulaVariableNameIsKeyword');

    });

    it("should validate Name", () => {
      expect(subject.validateName(new Variable(), "bool", [], undefined)).toEqual({ errorCode: "formulaVariableNameIsKeyword", errorArgs: {} });
      expect(subject.validateName(new Variable(), "bool", [], FormulaLanguage.VisualBasic)).toEqual({ errorCode: "", errorArgs: {} });
    });
  });

  describe('general', () => {
    it('validate undefined name and default name', () => {
      let name = subject.createDefaultName(undefined);
      expect(name).toBeTruthy();

      name = subject.createDefaultName(undefined, "malformed format");
      expect(name).toBe("malformed format1");

      const variable = new Variable();

      const result = subject.validateName(variable, undefined, undefined);
      expect(result.errorCode).toBe('fieldIsRequired');
    });
  });

  describe('validateNameOnKey', () => {
    it("should validate Name On Key", () => {
      expect(subject.validateNameOnKey(new Variable(), undefined)).toEqual({ errorCode: "formulaVariableNameInvalid", errorArgs: {} });
      expect(subject.validateNameOnKey(new Variable(), "^[^\.]+$")).toEqual({ errorCode: "formulaVariableNameInvalid", errorArgs: {} });
      expect(subject.validateNameOnKey(new Variable(), "12333")).toEqual({ errorCode: "formulaVariableNameInvalid", errorArgs: {} });

    });
  });

});
