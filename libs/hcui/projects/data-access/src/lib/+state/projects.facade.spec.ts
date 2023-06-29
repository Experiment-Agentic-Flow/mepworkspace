import { TestBed } from '@angular/core/testing';
import { HcuiProjectsFacade } from './projects.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HcuiProjectsFacade, provideMockStore(),  provideMockActions(() => actions$)],
    });
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(HcuiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });
});
