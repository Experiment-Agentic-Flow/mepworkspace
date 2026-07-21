import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemMapperService } from './estimate-line-item-mapper.service';

describe('EstimateLineItemMapperService', () => {
  let service: EstimateLineItemMapperService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateLineItemMapperService],
    });
    service = TestBed.inject(EstimateLineItemMapperService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should map ActiveTakeoff to EstimateLineItem', () => {
    const activeTakeoff = {
      id: '123456',
      catalogNmber: 'catalog-number-1',
      description: 'description',
      itemId: 'item-id',
      itemType: 'item-type',
      manufacturer: 'manufacturer',
      measureType: ItemMeasureType.Count,
      count: 5,
      pricing: {
        price: 3.89,
        priceQuantity: 2.5,
        priceTotal: 7.54,
      },
      labor: {
        labor: 3,
        laborQuantity: 2,
        laborTotal: 22.5,
        laborValues: {},
      },
    } as any;

    const drawing = {
      id: 'draw_123456',
      name: 'test drawing',
    } as any;

    const estimateId = 'est_1234';

    const partialLineItem = {
      material: 'copper',
      sizeString: '1/4',
      sizes: ['1/4', '1/2'],
    };

    const result = service.mapToEstimateLineItem(activeTakeoff, drawing, estimateId, partialLineItem);

    expect(result).toEqual(
      expect.objectContaining({
        id: activeTakeoff.id,
        catalogNumber: activeTakeoff.catalogNumber,
        drawingId: drawing.id,
        estimateId: estimateId,
        itemDescription: activeTakeoff.description,
        quantity: activeTakeoff.count,
      })
    );
  });
});
