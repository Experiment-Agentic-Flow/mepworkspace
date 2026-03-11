import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { getStyleOpacity } from './annotation-opacity-helper';

describe('getStyleOpacity', () => {
  [
    { transparency: 0, opacity: 1 },
    { transparency: 25, opacity: 0.75 },
    { transparency: 50, opacity: 0.5 },
    { transparency: 75, opacity: 0.25 },
    { transparency: 100, opacity: 0 },
  ].forEach(({ transparency, opacity }) => {
    it(`should return ${opacity} for transparency ${transparency}`, () => {
      const style = { transparency } as Style;
      const result = getStyleOpacity(style);
      expect(result).toBe(opacity);
    });
  });
});
