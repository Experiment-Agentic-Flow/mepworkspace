import { TestBed } from '@angular/core/testing';
import { HcuiProjectsFacade } from './projects.facade';
import { provideMockStore } from '@ngrx/store/testing';

describe('ProjectsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HcuiProjectsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(HcuiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });
});
