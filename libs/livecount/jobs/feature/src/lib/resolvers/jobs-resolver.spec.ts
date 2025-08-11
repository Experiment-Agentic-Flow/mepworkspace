import { TestBed } from '@angular/core/testing';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { jobsResolver } from './jobs-resolver';

describe('jobsResolver', () => {
  let stylesFacade: StylesFacade;
  let layersFacade: LayersFacade;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    stylesFacade = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacade);

    layersFacade = MockService(LayersFacade);
    spyOnAllFunctions(layersFacade);

    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    TestBed.configureTestingModule({
      providers: [
        { provide: StylesFacade, useFactory: () => stylesFacade },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: LayersFacade, useFactory: () => layersFacade },
      ],
    });
  });

  it('should reset the selected style to default', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(stylesFacade.resetActiveStyle).toHaveBeenCalled();
  });

  it('should clear the job styles', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(stylesFacade.clearJobStyles).toHaveBeenCalled();
  });

  it('should call sort drawings to reset activeSort to name and asc', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([{ sortBy: 'name', sortOrder: 'asc' }]);
  });

  it('should reset the selected layer to default', () => {
    TestBed.runInInjectionContext(() => jobsResolver(undefined, undefined));
    expect(layersFacade.resetActiveLayer).toHaveBeenCalled();
  });
});
