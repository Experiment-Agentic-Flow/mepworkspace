import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentPropertyMapper } from './content-property-mapper';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('ComponentPropertyMapper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContentPropertyMapper],
    });
  });

  it('should be created', () => {
    const subject: ContentPropertyMapper = TestBed.inject(ContentPropertyMapper);
    expect(subject).toBeTruthy();
  });

  describe('mapComponentProperties', () => {
    it('should map the properties from the discovery item', () => {
      const subject = TestBed.inject(ContentPropertyMapper);
      const item = {
        catalogNumber: 'catalog-number',
        itemType: 'item-type',
        laborHours: 1.123,
        laborQuantity: 1,
        manufacturerName: 'manufacturer',
        measureType: 'Length',
        id: 'item-id',
        size: 'size',
        priceQuantity: 100,
        unitPrice: 3.21,
        itemDescription: 'description',
        modelSources: [],
      };
      const result = subject.mapComponentProperties(item);

      expect(result).toEqual({
        catalogNumber: item.catalogNumber,
        itemType: item.itemType,
        manufacturerName: item.manufacturerName,
        measureType: ItemMeasureType.Length,
        labor: {
          laborHours: item.laborHours,
          uomQuantity: item.laborQuantity,
        },
        pricing: {
          unitPrice: item.unitPrice,
          uomQuantity: item.priceQuantity,
        },
        size: item.size,
      });
    });
  });
});
