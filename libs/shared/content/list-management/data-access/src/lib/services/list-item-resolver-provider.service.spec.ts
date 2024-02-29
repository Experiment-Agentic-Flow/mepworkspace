import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ListItemResolverProvider } from './list-item-resolver-provider.service';
import { CONTENT_LIST_ITEM_RESOLVER, ContentListItemResolver } from '@hcworkspace/shared/content/list-management/model';
import { ScopeService } from './scope.service';
import { MockService } from 'ng-mocks';

describe('ListItemResolverProvider', () => {
  let mockResolvers: ContentListItemResolver[];
  beforeEach(() => {
    mockResolvers = [];
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ListItemResolverProvider,
        { provide: CONTENT_LIST_ITEM_RESOLVER, useFactory: () => mockResolvers },
        { provide: ScopeService, useFactory: () => MockService(ScopeService) },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ListItemResolverProvider);
    expect(subject).toBeTruthy();
  });

  describe('getCurrentResolver', () => {
    it('should throw an error when no resolver can be found', () => {
        const subject = TestBed.inject(ListItemResolverProvider);
        expect(() => subject.getCurrentResolver()).toThrow();
    });

    it('should return the resolver that matches the current scope', () => {
        mockResolvers.push({ scope: 'A'}, { scope: 'B'});
        const scopeService = TestBed.inject(ScopeService);
        jest.spyOn(scopeService, 'scope', 'get').mockReturnValue('A');
        
        const subject = TestBed.inject(ListItemResolverProvider);
        
        expect(subject.getCurrentResolver()).toEqual({ scope: 'A'});
    });
  });
});
