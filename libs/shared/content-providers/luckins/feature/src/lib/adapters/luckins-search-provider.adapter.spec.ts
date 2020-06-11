import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LuckinsSearchProvider } from './luckins-search-provider.adapter';

describe('LuckinsSearchProvider', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        LuckinsSearchProvider, 
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(LuckinsSearchProvider);
    
    expect(subject).toBeDefined();
  });
});
