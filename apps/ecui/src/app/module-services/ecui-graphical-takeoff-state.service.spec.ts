import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EcuiGraphicalTakeoffStateService } from './ecui-graphical-takeoff-state.service';

import { TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { EstimateItemsFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';

describe('GraphicalTakeoffStateService', () => {
  beforeEach(() => {
    const annotationsFacade = {
      cancelTakeoff() {},
    };

    const estimateItemFacade = {
      get selectedEstimateItem$() {
        return EMPTY;
      },
      selectEstimateItem(estimateItem: EstimateItem) {},
    }

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EcuiGraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: EstimateItemsFacade, useFactory: () => estimateItemFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });

  it('selectedEstimateItem$ should return selected estimate item from estimate items store', () => {
    const estimateItem = { id: '1' } as EstimateItem;
    const estimateItemFacade = TestBed.inject(EstimateItemsFacade);
    spyOnProperty(estimateItemFacade, 'selectedEstimateItem$').and.returnValue(of(estimateItem));
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    const result = [];
    service.selectedEstimateItem$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual({ id: '1' });
  });

  it('should select estimate item', () => {
    const estimateItem = { id: '1' } as EstimateItem;
    const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
    spyOn(estimateItemsFacade, 'selectEstimateItem');
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    service.selectEstimateItem(estimateItem);

    expect(estimateItemsFacade.selectEstimateItem).toHaveBeenCalledWith(estimateItem);
  });
});
