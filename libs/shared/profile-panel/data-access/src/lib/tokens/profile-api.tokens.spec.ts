import { TestBed } from '@angular/core/testing';
import { PROFILE_API_URL, MY_TRIMBLE_PROFILE_URL } from './profile-api.tokens';

describe('Profile API Tokens', () => {
  describe('PROFILE_API_URL', () => {
    it('should provide default empty string when not configured', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      TestBed.configureTestingModule({});
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('');
      expect(consoleWarnSpy).toHaveBeenCalledWith('PROFILE_API_URL not provided. Using default mock URL.');

      consoleWarnSpy.mockRestore();
    });

    it('should use provided value when configured', () => {
      const testUrl = 'https://test.api.trimble.com';

      TestBed.configureTestingModule({
        providers: [{ provide: PROFILE_API_URL, useValue: testUrl }],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe(testUrl);
    });
  });

  describe('MY_TRIMBLE_PROFILE_URL', () => {
    it('should provide default empty string when not configured', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      TestBed.configureTestingModule({});
      const token = TestBed.inject(MY_TRIMBLE_PROFILE_URL);

      expect(token).toBe('');
      expect(consoleWarnSpy).toHaveBeenCalledWith('MY_TRIMBLE_PROFILE_URL not provided. Using default URL.');

      consoleWarnSpy.mockRestore();
    });

    it('should use provided value when configured', () => {
      const testUrl = 'https://test.myprofile.trimble.com';

      TestBed.configureTestingModule({
        providers: [{ provide: MY_TRIMBLE_PROFILE_URL, useValue: testUrl }],
      });
      const token = TestBed.inject(MY_TRIMBLE_PROFILE_URL);

      expect(token).toBe(testUrl);
    });
  });
});
