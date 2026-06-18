import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { DrawingsPageCardThumbnailComponent } from './drawings-page-card.thumbnail.component';

describe('DrawingsPageCardThumbnailComponent', () => {
  let component: DrawingsPageCardThumbnailComponent;
  let fixture: ComponentFixture<DrawingsPageCardThumbnailComponent>;
  let drawingsFacade: DrawingsFacade;
  let router: Router;
  let selectedDrawingIds: WritableSignal<Set<string>>;
  let allActiveDrawings: WritableSignal<Drawing[]>;
  let canvasCtx: Partial<CanvasRenderingContext2D>;
  let createdImages: { src?: string; width: number; height: number; onload?: () => void }[];

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    allActiveDrawings = signal([
      { id: 'digital-1', pngPath: 'drawing.png', thumbnailPath: 'thumb.png', rotation: 0 },
      { id: 'matrix-1', pngPath: 'drawing.png', thumbnailPath: 'thumb.png', transformMatrix: { a: 0, b: 1 } },
      { id: 'physical-1' },
    ] as Drawing[]);
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawingIds,
      allActiveDrawings,
      selectDrawing: jest.fn(),
    });
    router = MockService(Router, { navigate: jest.fn() });
    canvasCtx = {
      canvas: { width: 0, height: 0 } as HTMLCanvasElement,
      clearRect: jest.fn(),
      save: jest.fn(),
      restore: jest.fn(),
      translate: jest.fn(),
      rotate: jest.fn(),
      drawImage: jest.fn(),
      fillText: jest.fn(),
    };
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(canvasCtx as CanvasRenderingContext2D);
    createdImages = [];
    jest.spyOn(window, 'Image').mockImplementation(() => {
      const image = { width: 100, height: 50 } as { src?: string; width: number; height: number; onload?: () => void };
      createdImages.push(image);
      return image as unknown as HTMLImageElement;
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageCardThumbnailComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent(drawingId: string) {
    fixture = TestBed.createComponent(DrawingsPageCardThumbnailComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('drawingId', drawingId);
    fixture.detectChanges();
    return component;
  }

  it('should select the drawing and navigate to graphical takeoff when the thumbnail is clicked', () => {
    createComponent('digital-1');

    fixture.debugElement.query(By.css('figure')).nativeElement.click();

    expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('digital-1');
    expect(router.navigate).toHaveBeenCalledWith(['/graphical-takeoff']);
  });

  it('should apply the selected host class when the drawing is selected', () => {
    selectedDrawingIds.set(new Set(['digital-1']));

    createComponent('digital-1');

    expect(fixture.nativeElement.classList.contains('selected')).toBe(true);
  });

  it('should size the canvas when the component renders', () => {
    createComponent('digital-1');

    expect(canvasCtx.canvas.width).toBe(139);
    expect(canvasCtx.canvas.height).toBe(98);
  });

  it('should draw the thumbnail image when a thumbnail path exists', () => {
    createComponent('digital-1');
    const image = createdImages.find((x) => x.src === 'thumb.png');

    image.onload();

    expect(canvasCtx.clearRect).toHaveBeenCalled();
    expect(canvasCtx.drawImage).toHaveBeenCalled();
    expect(canvasCtx.restore).toHaveBeenCalled();
  });

  it('should render the physical drawing placeholder when the drawing is not digital', () => {
    createComponent('physical-1');
    const image = createdImages.find((x) => x.src === 'assets/estimation/images/physical-drawing.svg');

    image.onload();

    expect(canvasCtx.drawImage).toHaveBeenCalled();
    expect(canvasCtx.fillText).toHaveBeenCalled();
  });

  it('should derive the rotation from the transform matrix when one exists', () => {
    createComponent('matrix-1');
    const image = createdImages.find((x) => x.src === 'thumb.png');

    image.onload();

    // Assert — atan2(1, 0) = 90deg
    expect(canvasCtx.rotate).toHaveBeenCalledWith(Math.PI / 2);
  });
});
