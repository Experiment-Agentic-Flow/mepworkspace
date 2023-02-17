import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { AutomaticFittingsToggleFacade } from './automatic-fittings-toggle.facade';

describe('AutomaticFittingsToggleFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutomaticFittingsToggleFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AutomaticFittingsToggleFacade);
    expect(subject).toBeTruthy();
  });
});
