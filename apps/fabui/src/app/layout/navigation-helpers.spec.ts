import { isNavLinkActive } from './navigation-helpers';

describe('isNavLinkActive', () => {
  it('treats query params as active for the base projects route', () => {
    expect(isNavLinkActive('/projects?q=as', '/projects')).toBe(true);
  });

  it('treats query params as active for child projects routes', () => {
    expect(isNavLinkActive('/projects/123?q=as', '/projects')).toBe(true);
  });

  it('matches home routes exactly', () => {
    expect(isNavLinkActive('/home?q=1', '/home')).toBe(true);
    expect(isNavLinkActive('/projects', '/home')).toBe(false);
  });
});
