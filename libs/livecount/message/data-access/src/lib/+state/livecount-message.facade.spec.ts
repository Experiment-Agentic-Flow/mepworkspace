import { TestBed } from '@angular/core/testing';
import { LiveCountMessageFacade } from './livecount-message.facade';

describe('LiveCountMessageFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LiveCountMessageFacade],
    });
  });

  it('should create', () => {
    expect(TestBed.inject(LiveCountMessageFacade).disconnected).toBeDefined();
  });
});
