import { async, TestBed } from '@angular/core/testing';
import { TwineLibrariesModule } from './twine-libraries.module';

describe(TwineLibrariesModule.name, () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineLibrariesModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineLibrariesModule).toBeDefined();
  });
});
