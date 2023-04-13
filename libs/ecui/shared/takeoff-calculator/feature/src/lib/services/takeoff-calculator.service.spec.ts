import { TestBed } from '@angular/core/testing';
import { TakeoffCalculatorMessageKey } from "../components/takeoff-calculator/takeoff-calculator.component";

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

    spyOn(localStorage, 'getItem').and.callFake(mockLocalStorage.getItem);
    spyOn(localStorage, 'setItem').and.callFake(mockLocalStorage.setItem);
    spyOn(localStorage, 'removeItem').and.callFake(mockLocalStorage.removeItem);
    spyOn(localStorage, 'clear').and.callFake(mockLocalStorage.clear);

    TestBed.configureTestingModule({});
    service = TestBed.inject(TakeoffCalculatorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store value with key to storage and emit the same to subject', () => {
    const key = TakeoffCalculatorMessageKey.Add;
    const data = { value: { id: '1' } };
    const expectedData = JSON.stringify(data);

    service = TestBed.inject(TakeoffCalculatorService);

    service.store(key, data);

    expect(localStorage.getItem(key)).toEqual(expectedData);
  });

  it('should clear value by key from storage and emit the same to subject', () => {
    const key = TakeoffCalculatorMessageKey.Add;
    const expectedData = null;

    service = TestBed.inject(TakeoffCalculatorService);

    service.clear(key);

    expect(localStorage.getItem(key)).toEqual(expectedData);
  });

  it('should call back storageEventListener with takeoffQuantity result key and value', () => {
    const data = { value: { id: '1' } };
    const value = JSON.stringify(data);
    const expectedData = { key: TakeoffCalculatorMessageKey.Add, value: JSON.stringify({ id: '1' }) };

    service.storageEventListener({ key: TakeoffCalculatorMessageKey.Add, newValue: value });

    service.changes$.subscribe((changes) => {
      expect(changes).toBe(expectedData);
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
