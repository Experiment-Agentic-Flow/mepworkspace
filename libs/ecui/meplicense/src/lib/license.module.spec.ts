import {TestBed } from '@angular/core/testing';
import {LicenseModule} from './license.module';

describe('LicenseModule', () => {
    beforeEach((() => {
      TestBed.configureTestingModule({
        imports: [LicenseModule.forRoot(<any>{})]
      }).compileComponents();
    }));
  
    it('should create', () => {
      expect(LicenseModule).toBeDefined();
    });
  });

  