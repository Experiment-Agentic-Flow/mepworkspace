import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { AssembliesCalculatorState } from './assemblies-calculator-state';
import { AssembliesCalculatorStatus } from '@hcworkspace/ecui/shared/assemblies-calculator/model';

describe('AssembliesCalculatorState', () => {
  it('should initialize with defaults', () => {
    const store = new AssembliesCalculatorState();
    expect(store.status()).toBe(AssembliesCalculatorStatus.None);
    expect(store.variablesList()).toEqual([]);
  });

  it('should load formula', () => {
    const store = new AssembliesCalculatorState();
    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.variables = [];

    store.formulaLoaded(formula);

    expect(store.formulaResult().id).toBe('f1');
    expect(store.valuesList().length).toBe(0);
  });
});
