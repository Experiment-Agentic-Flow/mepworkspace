import { scalesReducer, ScalesState, initialState } from './scales.reducer';
import * as scalesActions from './scales.actions';

describe('Scales Reducer', () => {
  beforeEach(() => { });

  describe('default', () => {
    it('should return init state', () => {
      const action = {} as any;
      const newState: ScalesState = scalesReducer(undefined, action);
      expect(newState).toEqual(initialState);
    });
  });

  describe('loadAnnotationsTemplateSuccess$', () => {
    it('should set annotationsTemplate in state if loadAnnotationsTemplateSuccess action is executed', () => {
      const template = <any>{
        id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric"
      };
      const action = scalesActions.loadScalesSuccess(template);
      const result: ScalesState = scalesReducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.scales).toEqual(template);
    });
  });

  it('should reset state to initial when loadScales dispatched', () => {
    const action = scalesActions.loadScales();
    const result: ScalesState = scalesReducer(initialState, action);
    expect(result).toBeDefined();
    expect(result).toEqual(initialState);
  });

});
