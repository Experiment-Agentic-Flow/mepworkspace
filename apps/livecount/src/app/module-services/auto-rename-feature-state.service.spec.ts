import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';

import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import { AutoRenameFeatureStateService } from './auto-rename-feature-state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

describe('AutoRenameFeatureStateService', () => {
  beforeEach(() => {
    const drawingsFacadeStub = MockService(DrawingsFacade, {
      allDrawings$: EMPTY,
    });
    const estimatesFacadeStub = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });
    const drawingsServiceStub = MockService(DrawingsService);
    spyOnAllFunctions(drawingsServiceStub);

    TestBed.configureTestingModule({
      providers: [
        AutoRenameFeatureStateService,
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AutoRenameFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('drawingImages$ should provide drawing images', () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      {
        id: 'drawing-id-1',
        name: 'drawing-name-1',
        pngPath: 'png-path-1',
      },
      {
        id: 'drawing-id-2',
        name: 'drawing-name-2',
        pngPath: 'png-path-2',
        isDigitalDrawing: true,
      },
    ] as Drawing[]);

    const emits = [];
    const subject = TestBed.inject(AutoRenameFeatureStateService);
    subject.drawingImages$.subscribe((drawingImages) => emits.push(drawingImages));

    expect(emits[0]).toEqual([
      {
        id: 'drawing-id-2',
        name: 'drawing-name-2',
        imageUrl: 'png-path-2',
      },
    ] as DrawingImage[]);
  });

  it('checkDrawingNameExistence should call drawingsService.drawingNameExists', () => {
    const drawingsService = TestBed.inject(DrawingsService);
    const subject = TestBed.inject(AutoRenameFeatureStateService);
    subject.checkDrawingNameExistence('estimate-id', 'drawing-name');

    expect(drawingsService.drawingNameExists).toHaveBeenCalledWith('estimate-id', 'drawing-name');
  });
});
