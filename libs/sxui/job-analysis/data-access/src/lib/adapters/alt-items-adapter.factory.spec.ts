import { TestBed } from '@angular/core/testing';
import { AltItemsAdapterFactory } from './alt-items-adapter.factory';

describe('AltItemsAdapterFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AltItemsAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('createAdapter', () => {
    const subject = TestBed.inject(AltItemsAdapterFactory);
    const createAdapterSpy = spyOn(subject, 'createAdapter').and.callThrough();
    subject.createAdapter();
    expect(createAdapterSpy).toHaveBeenCalled();
  });
});
