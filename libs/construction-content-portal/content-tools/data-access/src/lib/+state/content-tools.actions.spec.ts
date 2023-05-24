import * as contentToolsActions from './content-tools.actions';

describe('Content Tools Actions', () => {
  it('should handle job import dialog action', () => {
    expect(contentToolsActions.loaded.type).toEqual(
      '[ContentTools Page] Loaded'
    );
  });
});
