import { annotationsQuery } from './annotations.selectors';

describe('Annotations Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = { annotations: { annotationsTemplate: {test:"12345"} } };
  });

  describe('Annotation Selectors', () => {
    it("getAnnotationsTemplate() should return the annotations template", () => {
      const result = annotationsQuery.getAnnotationsTemplate(storeState);
      expect(result).toEqual({test:"12345"} );
    });

   
  });
});