import { SxuiSearchModelModule } from './sxui-search-model.module';
import { TestBed, waitForAsync } from '@angular/core/testing';

describe('SxuiSearchModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SxuiSearchModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SxuiSearchModelModule).toBeDefined();
  });
});
