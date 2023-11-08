import { TestBed } from '@angular/core/testing';
import { ScopeService } from './scope.service';

describe('ScopeService', () => {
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

  it('should set the scope', () => {
    const subject = TestBed.inject(ScopeService);
    subject.setScope('scope');
    expect(subject.scope).toEqual('scope');
  });
});