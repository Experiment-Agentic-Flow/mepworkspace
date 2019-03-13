import { async, TestBed } from '@angular/core/testing';
import { TwinePersistModule } from './twine-persist.module';

describe('TwinePersistModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwinePersistModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwinePersistModule).toBeDefined();
  });
});
