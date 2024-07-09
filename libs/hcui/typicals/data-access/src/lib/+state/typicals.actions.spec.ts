import * as TypicalsActions from './typicals.actions';
describe('Typicals Actions', () => {
  it('should create an action to create a typical', () => {
    const request = true;
    const action = TypicalsActions.createTypical({ request });

    expect(action.type).toBe('[Typicals] Create Typical');
    expect(action.request).toBe(true);
  });

  it('should create an action to signal successful creation of a typical', () => {
    const response = true;
    const action = TypicalsActions.typicalCreateSuccess({ response });

    expect(action.type).toBe('[Typicals] Create Typical Success');
    expect(action.response).toBe(true);
  });
});
