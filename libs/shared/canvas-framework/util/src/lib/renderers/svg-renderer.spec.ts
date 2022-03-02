import { TestBed } from '@angular/core/testing';
import { SvgRenderer } from './svg-renderer';

describe('Svg Renderer', () =>{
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

  let svgRenderer: SvgRenderer;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SvgRenderer]
    });

    svgRenderer = TestBed.inject(SvgRenderer);
    svgRenderer.setCanvasContext(ctx);
    spyOnAllFunctions(ctx);
  });

  it('should be created', () => {
    expect(svgRenderer).toBeTruthy();
  });


});