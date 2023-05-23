import { TestBed } from '@angular/core/testing';
import { EditComponentAdapterFactory } from './edit-component-adapter.factory';

describe('EditComponentAdapterFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(EditComponentAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('createAdapter', () => {
    const subject = TestBed.inject(EditComponentAdapterFactory);
    const createAdapterSpy = spyOn(subject, 'createAdapter').and.callThrough();
    subject.createAdapter();
    expect(createAdapterSpy).toHaveBeenCalled();
  });
});
