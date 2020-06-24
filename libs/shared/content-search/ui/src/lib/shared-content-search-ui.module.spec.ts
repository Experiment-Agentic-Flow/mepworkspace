import { async, TestBed } from '@angular/core/testing';
import { SharedContentSearchUiModule } from './shared-content-search-ui.module';

describe('SharedContentSearchUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentSearchUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentSearchUiModule).toBeDefined();
  });
});
