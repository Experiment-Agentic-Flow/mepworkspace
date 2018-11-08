import { async, TestBed } from '@angular/core/testing';
import { PersistModule } from './persist.module';

describe('PersistModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PersistModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PersistModule).toBeDefined();
  });
});
