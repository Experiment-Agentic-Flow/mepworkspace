import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CxuiProjectsFacade } from './projects.facade';

describe('ProjectsFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CxuiProjectsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(CxuiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });
});
