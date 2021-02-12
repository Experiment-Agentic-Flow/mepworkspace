import { using } from 'jasmine-test-cases';
import { annotationsReducer, AnnotationsState, initialState } from './annotations.reducer';
import * as annotationsActions from './annotations.actions';

describe('EstimateTakeoff Reducer', () => {
    beforeEach(() => { });

    describe('default', () => {
        it('should return init state', () => {
          const action = {} as any;
          const newState: AnnotationsState = annotationsReducer(undefined, action);
  
          expect(newState).toEqual(initialState);
        });
      });

    describe('loadAnnotationsTemplateSuccess$', () => {
        it('should set annotationsTemplate and annotationsTemplateLoaded to true in state if loadAnnotationsTemplateSuccess action is executed', () => {
            const template = {
                                "type":"triangle",
                                "version":1,
                                "originX":"center",
                                "originY":"center",
                                "left":-240.67,
                                "top":-115.68,
                                "width":20,
                                "height":20,
                                "fill":"#A51D25"
                            };

            const action = annotationsActions.loadAnnotationsTemplateSuccess(template);
            const result: AnnotationsState = annotationsReducer(initialState, action);
            expect(result).toBeDefined();
            expect(result.annotationsTemplate).toEqual(template);

            expect(result.annotationsTemplateLoaded).toEqual(true);
        });

    });


});
