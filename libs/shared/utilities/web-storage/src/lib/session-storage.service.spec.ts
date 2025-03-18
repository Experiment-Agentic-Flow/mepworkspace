import { TestBed } from '@angular/core/testing';

import { SessionStorageService } from './session-storage.service';

describe('SessionStorageService', () => {
  let subject: SessionStorageService;

  let storage: Partial<Storage>;
  beforeEach(() => {
    storage = {
      getItem: jest.fn().mockName('windowSessionStorage.getItem'),
      setItem: jest.fn().mockName('windowSessionStorage.setItem'),
    };
    jest.spyOn(window, 'sessionStorage', 'get').mockReturnValue(storage as any);

    TestBed.configureTestingModule({});
    subject = TestBed.inject(SessionStorageService);
  });

  describe('get', () => {
    it('should get from sessionStorage with prefixed key', () => {
      subject.get('something');
      expect(storage.getItem).toHaveBeenCalledWith('mep.something');
    });

    it('should return parsed string value', () => {
      (storage.getItem as jest.Mock).mockReturnValue('{"testKey":"testValue"}');
      const result = subject.get('something');
      expect(result).toEqual({ testKey: 'testValue' });
    });

    it('should return undefined if value is an empty string', () => {
      (storage.getItem as jest.Mock).mockReturnValue('');
      const result = subject.get('something');
      expect(result).toBe(undefined);
    });

    it('should return undefined if value is the string "undefined"', () => {
      // window.sessionStorage returns "undefined" if undefined is stored

      (storage.getItem as jest.Mock).mockReturnValue('undefined');
      const result = subject.get('something');
      expect(result).toBe(undefined);
    });

    it('should return null if value is null', () => {
      (storage.getItem as jest.Mock).mockReturnValue(null);
      const result = subject.get('something');
      expect(result).toBe(null);
    });
  });

  describe('set', () => {
    it('should set to sessionStorage with prefixed key', () => {
      subject.set('something', {});

      expect(storage.setItem).toHaveBeenCalled();
      expect((storage.setItem as jest.Mock).mock.lastCall[0]).toBe('mep.something');
    });

    it('should set stringified value to sessionStorage', () => {
      subject.set('something', { testKey: 'testValue' });

      expect(storage.setItem).toHaveBeenCalled();
      expect((storage.setItem as jest.Mock).mock.lastCall[1]).toBe('{"testKey":"testValue"}');
    });
  });
});
