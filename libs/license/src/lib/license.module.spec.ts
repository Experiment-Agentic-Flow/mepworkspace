import { async, TestBed } from '@angular/core/testing';
import { LicenseModule } from './license.module';

describe('LicenseModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [LicenseModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(LicenseModule).toBeDefined();
  });
});
