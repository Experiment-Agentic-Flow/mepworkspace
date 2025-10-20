import { windowLocationIsLogin } from './route-paths';

describe('windowLocationIsLogin', () => {
  [
    ['/login', true],
    ['/home/login', true],
    ['/home/login2', true],
    ['/embed/login', true],
    ['/customers', false],
    ['/graphical-takeoff', false],
  ].forEach(([pathname, expected]) => {
    it(`should return ${expected} for path "${pathname}"`, () => {
      jest.spyOn(window, 'location', 'get').mockReturnValue({ pathname } as any);

      const result = windowLocationIsLogin();

      expect(result).toBe(expected);
    });
  });
});
