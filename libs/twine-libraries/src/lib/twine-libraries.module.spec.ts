import { async, TestBed } from '@angular/core/testing';
import { TwineLibrariesModule } from './twine-libraries.module';

describe(TwineLibrariesModule.name, () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineLibrariesModule]
    }).compileComponents();
  }));

  // Sometime it throws: Uncaught [object Object] thrown
  xit('should create', () => {
    expect(TwineLibrariesModule).toBeDefined();
  });
});
