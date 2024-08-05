import * as TypicalsActions from './typicals.actions';

describe('Typicals Actions', () => {
  it('should create an action to create a typical', () => {
    const typicalData = { estimateId: '111', name: 'typi' };
    const action = TypicalsActions.createTypical({ typicalData });

    expect(action.type).toBe('[Typicals] Create Typical');
    expect(action.typicalData).toBeDefined();
    expect(action.typicalData.estimateId).toEqual('111');
    expect(action.typicalData.name).toEqual('typi');
  });

  it('should create an action to signal successful creation of a typical', () => {
    const response = true;
    const action = TypicalsActions.createTypicalSuccess({ response });

    expect(action.type).toBe('[Typicals] Create Typical Success');
    expect(action.response).toBe(true);
  });

  it('should create an action to reset typical creation', () => {
    const action = TypicalsActions.resetTypicalCreated();

    expect(action.type).toBe('[Typicals] Reset Typical Created');
  });
});
