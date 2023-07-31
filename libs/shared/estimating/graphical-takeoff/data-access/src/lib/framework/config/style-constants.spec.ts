import { StyleConstants } from './style-constants';

describe('StyleConstants', () => {
  describe('SELECT_STYLE()', () => {
    it('should have the initial values after a new instance was created', () => {
      const modifiedObject = StyleConstants.SELECT_STYLE.unlinked;
      modifiedObject.border = 'red';
      const unchangedObject = StyleConstants.SELECT_STYLE.unlinked;

      expect(unchangedObject.border).not.toEqual(modifiedObject.border);
    });
  });
});
