import { waitForAsync, TestBed } from '@angular/core/testing';
// import { TeklamepElementselectorUtilModule } from './teklamep-elementselector-util.module';
import { SharedCanvasFrameworkUtilModule } from "./shared-canvas-framework-util.module";

describe('SharedCanvasFrameworkUtilModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedCanvasFrameworkUtilModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(SharedCanvasFrameworkUtilModule).toBeDefined();
  });
});
