import { TestBed } from '@angular/core/testing';
import { CanvasRenderer } from './canvas-renderer';
import {PointStyleRenderer} from './point-style-renderer';

describe('Point Style Renderer', () => {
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

  let pointStyleRenderer;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [CanvasRenderer, PointStyleRenderer]
    });
    pointStyleRenderer = TestBed.inject(CanvasRenderer);

  });

  it('should be created', () => {
    expect(pointStyleRenderer).toBeTruthy();
  });

});