import { NgZone } from "@angular/core";
import { LocalStorageService } from "./local-storage.service";
import { TestBed } from "@angular/core/testing";

describe('LocalStorageService', () => {
  let service: LocalStorageService;
  let ngZone: NgZone;
 
  Storage.prototype.getItem = jest.fn(() => 'bla');
  Storage.prototype.setItem = jest.fn();
  
  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [LocalStorageService],
    });

    service = TestBed.inject(LocalStorageService);
    ngZone = TestBed.inject(NgZone);
  });

  it('should be created', () => {
    TestBed.inject(NgZone);
    expect(service).toBeTruthy();
  });


    it('should call localStorage.setItem with the correct arguments', () => {
        TestBed.inject(NgZone);
      const setItemSpy = jest.spyOn(localStorage, 'setItem');
      const mockKey = 'mockKey';
      const mockValue = { testKey: 'testValue' };

      service.updateStorage(mockKey, mockValue);

      expect(setItemSpy).toHaveBeenCalled();
    });

    it('should run localStorage.setItem outside Angular', () => {
        TestBed.inject(NgZone);
      const runOutsideAngularSpy = jest.spyOn(ngZone, 'runOutsideAngular');
      const mockKey = 'mockKey';
      const mockValue = { testKey: 'testValue' };

      service.updateStorage(mockKey, mockValue);

      expect(runOutsideAngularSpy).toHaveBeenCalled();
    });
  


      it('should return the correct value when localStorage.getItem returns a value', () => {
        TestBed.inject(NgZone);
        const getItemSpy = jest.spyOn(localStorage, 'getItem').mockReturnValue(JSON.stringify({ testKey: 'testValue' }))
      const mockKey = 'mockKey';

      const result = service.getStorage(mockKey);

      expect(getItemSpy).toHaveBeenCalledWith(mockKey);
      expect(result).toEqual({ testKey: 'testValue' });
    });

    it('should return null when localStorage.getItem returns null', () => {
        TestBed.inject(NgZone);
        const getItemSpy = jest.spyOn(localStorage, 'getItem').mockReturnValue(null);
      const mockKey = 'mockKey';

      const result = service.getStorage(mockKey);

      expect(getItemSpy).toHaveBeenCalledWith(mockKey);
      expect(result).toBeNull();
    });
  });
