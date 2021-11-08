import { TestBed } from '@angular/core/testing';
import { CanvasRenderer } from './canvas-renderer';
import {PointStyleRenderer} from './point-style-renderer';

describe('Canvas Renderer', () => {
  const ctx = <any> {
    beginPath(){},
    closePath(){},
    arc(){},
    moveTo(){},
    lineTo(){},
    stroke(){},
    fill(){},
    rotate(){},
  } as CanvasRenderingContext2D;

  let canvasRenderer;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [CanvasRenderer, PointStyleRenderer]
    });
    canvasRenderer = TestBed.inject(CanvasRenderer);

    canvasRenderer.setCanvasContext(ctx);
    spyOnAllFunctions(ctx);
    spyOn(canvasRenderer.options, 'renderFill').and.callThrough();
    spyOn(canvasRenderer.options, 'renderStroke').and.callThrough();
  });

  it('should be created', () => {
    expect(canvasRenderer).toBeTruthy();
  });

});