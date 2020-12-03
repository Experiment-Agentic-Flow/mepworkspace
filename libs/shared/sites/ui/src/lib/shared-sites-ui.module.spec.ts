import { async, TestBed } from '@angular/core/testing';
import { SharedSitesUiModule } from './shared-sites-ui.module';

describe('SharedSitesUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedSitesUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedSitesUiModule).toBeDefined();
  });
});
