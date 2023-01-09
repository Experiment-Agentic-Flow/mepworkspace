import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwinePersistModule } from './twine-persist.module';

describe('TwinePersistModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [TwinePersistModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(TwinePersistModule).toBeDefined();
  });
});
