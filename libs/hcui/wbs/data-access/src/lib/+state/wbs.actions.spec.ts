import * as fromWbs from './wbs.actions';

describe('loadWbss', () => {
  it('should return an action', () => {
    expect(fromWbs.loadWbss().type).toBe('[Wbs] Load Wbss');
  });
});
