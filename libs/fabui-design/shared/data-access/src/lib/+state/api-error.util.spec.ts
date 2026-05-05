import { formatApiError } from './api-error.util';

describe('formatApiError', () => {
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('summarizes ASP.NET ModelState errors field-by-field', () => {
    const err = {
      status: 400,
      error: {
        title: 'One or more validation errors occurred.',
        errors: {
          Name: ['Name is required.'],
          StartDate: ['Start date must be a valid date.', 'Too old.'],
        },
      },
    };
    const msg = formatApiError('createProject', err);
    expect(msg).toContain('Name: Name is required.');
    expect(msg).toContain('StartDate: Start date must be a valid date.');
    expect(consoleSpy).toHaveBeenCalledWith('[fabui-design] createProject', err);
  });

  it('falls back to title when no ModelState errors', () => {
    expect(formatApiError('x', { error: { title: 'Conflict' } })).toBe('Conflict');
  });

  it('falls back to message on raw Error', () => {
    expect(formatApiError('x', new Error('boom'))).toBe('boom');
  });

  it('falls back to a generic message when nothing is present', () => {
    expect(formatApiError('x', null)).toBe('Unknown error');
  });
});
