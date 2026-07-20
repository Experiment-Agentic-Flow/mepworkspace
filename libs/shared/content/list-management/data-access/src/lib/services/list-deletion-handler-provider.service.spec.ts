import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ListDeletionHandlerProvider } from './list-deletion-handler-provider.service';
import { LIST_DELETION_HANDLER, ListDeletionHandler } from '@hcworkspace/shared/content/list-management/model';
import { ScopeService } from './scope.service';
import { MockService } from 'ng-mocks';

describe('ListItemResolverProvider', () => {
  let mockHandlers: ListDeletionHandler[];
  beforeEach(() => {
    mockHandlers = null;
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ListDeletionHandlerProvider,
        { provide: LIST_DELETION_HANDLER, useFactory: () => mockHandlers },
        { provide: ScopeService, useFactory: () => MockService(ScopeService) },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ListDeletionHandlerProvider);
    expect(subject).toBeTruthy();
  });

  describe('getCurrentHandler', () => {
    it('should return the handler that matches the current scope', () => {
      mockHandlers = [
        { scope: 'A', canDelete: jest.fn() },
        { scope: 'B', canDelete: jest.fn() },
      ];
      const scopeService = TestBed.inject(ScopeService);
      jest.spyOn(scopeService, 'scope', 'get').mockReturnValue('A');

      const subject = TestBed.inject(ListDeletionHandlerProvider);

      expect(subject.getCurrentHandler()).toEqual({ scope: 'A', canDelete: expect.any(Function) });
    });

    it('should return undefined if no handler matches the current scope', () => {
      const subject = TestBed.inject(ListDeletionHandlerProvider);

      expect(subject.getCurrentHandler()).toBeUndefined();
    });
  });
});
