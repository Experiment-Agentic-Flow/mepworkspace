import { windowLocationIsLogin } from './route-paths';

describe('windowLocationIsLogin', () => {
  const originalPathname = window.location.pathname;

  afterEach(() => {
    window.history.pushState({}, '', originalPathname);
  });

  [
    ['/login', true],
    ['/home/login', true],
    ['/home/login2', true],
    ['/embed/login', true],
    ['/customers', false],
    ['/graphical-takeoff', false],
  ].forEach(([pathname, expected]) => {
    it(`should return ${expected} for path "${pathname}"`, () => {
      window.history.pushState({}, '', pathname as string);

      const result = windowLocationIsLogin();

      expect(result).toBe(expected);
    });
  });
});
