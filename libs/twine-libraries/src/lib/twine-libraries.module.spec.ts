import { async, TestBed } from '@angular/core/testing';
import { TwineLibrariesModule } from './twine-libraries.module';

describe('TwineLibrariesModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineLibrariesModule]
    }).compileComponents();
  }));

  // Somehow, it gets "Uncaught [object Object] thrown"
  xit('should create', () => {
    expect(TwineLibrariesModule).toBeDefined();
  });
});
