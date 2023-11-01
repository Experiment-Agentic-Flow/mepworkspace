import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentUnifiedSearchUiModule } from './shared-content-unified-search-ui.module';

describe('SharedContentUnifiedSearchUiModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentUnifiedSearchUiModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentUnifiedSearchUiModule).toBeDefined();
  });
});
