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

  it('should create an action to check if a typical exists', () => {
    const typicalData = { estimateId: '111', name: 'room1' };
    const action = TypicalsActions.checkIsExistingTypical({ typicalData });

    expect(action.type).toBe('[Typicals] Check Is Existing Typical');
  });

  it('should create an action to signal if a typical exists or not', () => {
    const action = TypicalsActions.isExistingTypical ({ typicalItemExists: true });

    expect(action.type).toBe('[Typicals] Is Existing Typical');
  });

  it('should create an action to edit a typical', () => {
    const typicalData = { estimateId: '111', name: 'typi' };
    const action = TypicalsActions.editTypical({ typicalData });

    expect(action.type).toBe('[Typicals] Edit Typical');
    expect(action.typicalData).toBeDefined();
    expect(action.typicalData.estimateId).toEqual('111');
    expect(action.typicalData.name).toEqual('typi');
  });

  it('should create an action to signal successful editing of a typical', () => {
    const response = true;
    const action = TypicalsActions.editTypicalSuccess({ response });

    expect(action.type).toBe('[Typicals] Edit Typical Success');
    expect(action.response).toBe(true);
  });

  it('should create an action to typical Error', () => {
    const action = TypicalsActions.typicalError();

    expect(action.type).toBe('[Typicals] Typical Error');
  });

  it('should create an action to add items to a typical', () => {
    const typicalInfo = { typicalHeaderId: '111', typicalDefinitionIds: ['1'] };
    const action = TypicalsActions.addItemsToTypical({ typicalInfo });

    expect(action.type).toBe('[Typicals] Add Items To Typical');
    expect(action.typicalInfo).toBeDefined();
    expect(action.typicalInfo.typicalHeaderId).toEqual('111');
    expect(action.typicalInfo.typicalDefinitionIds).toEqual(['1']);
  });

  it('should create an action to signal successful adding items to a typical', () => {
    const response = true;
    const action = TypicalsActions.addItemsToTypicalSuccess({ response });

    expect(action.type).toBe('[Typicals] Add Items To Typical Success');
    expect(action.response).toBe(true);
  });
});
