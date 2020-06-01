import { TestBed } from '@angular/core/testing';
import { ContentSearchFacade } from './content-search.facade';
import { provideMockStore } from '@ngrx/store/testing';

describe('ContentSearchFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentSearchFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ContentSearchFacade);
    expect(subject).toBeTruthy();
  });
});