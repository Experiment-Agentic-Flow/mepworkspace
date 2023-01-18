import { TestBed } from '@angular/core/testing';
import { SharedCanvasFrameworkUtilModule } from './shared-canvas-framework-util.module';

describe('SharedCanvasFrameworkUtilModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedCanvasFrameworkUtilModule],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(SharedCanvasFrameworkUtilModule).toBeDefined();
  });
});
