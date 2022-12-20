import { TestBed } from '@angular/core/testing';
import { TopazDataAccessStateService } from './topaz-data-access-state.service';

describe('TopazDataAccessStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TopazDataAccessStateService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TopazDataAccessStateService);
    expect(subject).toBeTruthy();
  });
});
