import { waitForAsync, TestBed } from '@angular/core/testing';
import { CanvasModule } from './canvas.module';

describe('CanvasModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [CanvasModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(CanvasModule).toBeDefined();
  });
});
