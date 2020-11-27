import { WbsFacade } from './wbs.facade';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';

describe('WbsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WbsFacade, provideMockStore()]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsFacade);
    expect(subject).toBeTruthy();
  });
});
