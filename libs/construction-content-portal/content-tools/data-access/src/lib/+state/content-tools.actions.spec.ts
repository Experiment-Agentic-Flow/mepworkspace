import * as contentToolsActions from './content-tools.actions';

describe('Content Tools Actions', () => {
  it('should handle content tools import action', () => {
    expect(contentToolsActions.loaded.type).toEqual(
      '[ContentTools Page] Loaded'
    );
  });
});

describe('Content Tools Actions', () => {
  it('should handle content tools import action', () => {
    expect(contentToolsActions.handleRowClickEditComponent.type).toEqual(
      '[ContentTools Page] HandleRowClickEditComponent'
    );
  });
});
