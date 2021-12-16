import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedCanvasFrameworkModelModule } from './shared-canvas-framework-model.module'

describe('SharedCanvasFrameworkModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedCanvasFrameworkModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedCanvasFrameworkModelModule).toBeDefined();
  });
});
