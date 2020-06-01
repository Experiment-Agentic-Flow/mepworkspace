import { TestBed } from '@angular/core/testing';
import { ContentSearchFacade } from './content-search.facade';
import { ContentProviderFacade } from './content-provider.facade';
import { provideMockStore } from '@ngrx/store/testing';

describe('ContentProviderFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentProviderFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ContentProviderFacade);
    expect(subject).toBeTruthy();
  });
});