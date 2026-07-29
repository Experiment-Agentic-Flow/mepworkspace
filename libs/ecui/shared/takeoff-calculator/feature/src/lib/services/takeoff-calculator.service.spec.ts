import { TestBed } from '@angular/core/testing';
import { TakeoffCalculatorMessageKey } from '../components/takeoff-calculator/takeoff-calculator-message-key';
import { TakeoffCalculatorService } from './takeoff-calculator.service';

describe('TakeoffCalculatorService', () => {
  let service: TakeoffCalculatorService;

  beforeEach(() => {
    let store = {};
    const mockLocalStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      },
    };

    // jsdom's localStorage methods are on Storage.prototype and non-configurable
    // on the instance, so we must spy via Storage.prototype.
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(mockLocalStorage.getItem);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(mockLocalStorage.setItem);
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(mockLocalStorage.removeItem);
    jest.spyOn(Storage.prototype, 'clear').mockImplementation(mockLocalStorage.clear);

    TestBed.configureTestingModule({});
    service = TestBed.inject(TakeoffCalculatorService);
  });

  describe('service creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('store', () => {
    it('should store value with key to storage and emit the same to subject', () => {
      const key = TakeoffCalculatorMessageKey.Add;
      const data = { value: { id: '1' } };
      const expectedData = JSON.stringify(data);
      let emittedChange: any;

      service.changes$.subscribe((change) => {
        emittedChange = change;
      });

      service.store(key, data);

      expect(localStorage.getItem(key)).toEqual(expectedData);
      expect(emittedChange).toEqual({ key, value: data });
    });
  });

  describe('clear', () => {
    it('should clear value by key from storage and emit null value to subject', () => {
      const key = TakeoffCalculatorMessageKey.Add;
      let emittedChange: any;

      service.changes$.subscribe((change) => {
        emittedChange = change;
      });

      service.clear(key);

      expect(localStorage.getItem(key)).toBeNull();
      expect(emittedChange).toEqual({ key, value: null });
    });
  });

  describe('storageEventListener', () => {
    it('should call back storageEventListener with takeoffQuantity result key and value', () => {
      const expectedData = { key: TakeoffCalculatorMessageKey.Add, value: { id: '1' } };
      let changes1: any;

      service.changes$.subscribe((changes) => {
        changes1 = changes;
      });

      service.storageEventListener({ key: TakeoffCalculatorMessageKey.Add, newValue: JSON.stringify({ id: '1' }) });

      expect(changes1).toEqual(expectedData);
    });

    it('should call back storageEventListener with MoveToNextItem true', () => {
      const value = JSON.stringify(true);
      const expectedData = { key: TakeoffCalculatorMessageKey.MoveToNextItem, value: true };
      let changes1: any;

      service.changes$.subscribe((changes) => {
        changes1 = changes;
      });

      service.storageEventListener({ key: TakeoffCalculatorMessageKey.MoveToNextItem, newValue: value });

      expect(changes1).toEqual(expectedData);
    });

    it('should call back storageEventListener with MoveToNextItem false', () => {
      const value = JSON.stringify(false);
      const expectedData = { key: TakeoffCalculatorMessageKey.MoveToNextItem, value: false };
      let changes1: any;

      service.changes$.subscribe((changes) => {
        changes1 = changes;
      });

      service.storageEventListener({ key: TakeoffCalculatorMessageKey.MoveToNextItem, newValue: value });

      expect(changes1).toEqual(expectedData);
    });

    it('should emit changes when storageEventListener is called with Subtract key', () => {
      const data = { id: '2' };
      const expectedData = { key: TakeoffCalculatorMessageKey.Subtract, value: data };
      let emittedChange: any;

      service.changes$.subscribe((change) => {
        emittedChange = change;
      });

      service.storageEventListener({ key: TakeoffCalculatorMessageKey.Subtract, newValue: JSON.stringify(data) });

      expect(emittedChange).toEqual(expectedData);
    });

    it('should not emit when storageEventListener is called with an unknown key', () => {
      let emitted = false;

      service.changes$.subscribe(() => {
        emitted = true;
      });

      service.storageEventListener({ key: 'unknown.key', newValue: JSON.stringify({ id: '1' }) });

      expect(emitted).toBe(false);
    });

    it('should use fallback value when storageEventListener receives invalid JSON', () => {
      const invalidJson = 'not-valid-json';
      let emittedChange: any;

      service.changes$.subscribe((change) => {
        emittedChange = change;
      });

      service.storageEventListener({ key: TakeoffCalculatorMessageKey.Add, newValue: invalidJson });

      expect(emittedChange).toEqual({ key: TakeoffCalculatorMessageKey.Add, value: { value: invalidJson } });
    });
  });

  // it('should call back storageEventListener with variable key and value', () => {
  //   const expectedData = { key: service.variableKey, value: JSON.stringify({ id: '1' }) };

  //   service.storageEventListener({ key: service.variableKey, newValue: 'invalid-value' });

  //   service.changes$.subscribe((changes) => {
  //     expect(changes).toBe(expectedData);
  //   });
  // });

  // it('should call back storageEventListener with unlink key and value', () => {
  //   const data = { value: { id: '1' } };
  //   const value = JSON.stringify(data);
  //   const expectedData = { key: service.unlinkKey, value: JSON.stringify({ id: '1' }) };

  //   service.storageEventListener({ key: service.unlinkKey, newValue: value });

  //   service.changes$.subscribe((changes) => {
  //     expect(changes).toBe(expectedData);
  //   });
  // });
});
