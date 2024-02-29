import { TestBed } from '@angular/core/testing';
import { ScopeService } from './scope.service';

describe.only('ScopeService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [ScopeService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ScopeService);
    expect(subject).toBeTruthy();
  });

  it('should set the scope when a scope is specified', () => {
    const subject = TestBed.inject(ScopeService);
    subject.setScope('scope');
    expect(subject.scope).toEqual('scope');
  });

  [undefined, null, ''].forEach((scope) => {
    it('should throw an error when no scope has been specified', () => {
      const subject = TestBed.inject(ScopeService);

      expect(() => subject.setScope(scope)).toThrow();
    });
  });
});
