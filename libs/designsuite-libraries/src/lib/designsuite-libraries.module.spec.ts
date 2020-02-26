import { async, TestBed } from '@angular/core/testing';
import { DesignsuiteLibrariesModule } from './designsuite-libraries.module';

xdescribe('DesignsuiteLibrariesModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DesignsuiteLibrariesModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(DesignsuiteLibrariesModule).toBeDefined();
  });
});
