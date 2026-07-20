import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentPropertyMapper } from './component-property-mapper';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('ComponentPropertyMapper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ComponentPropertyMapper],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ComponentPropertyMapper);
    expect(subject).toBeTruthy();
  });

  describe('mapDiscoveryItemToComponent', () => {
    it('should map the properties from the discovery item', () => {
      const subject = TestBed.inject(ComponentPropertyMapper);
      const item = {
        catalogNumber: 'catalog-number',
        itemType: 'item-type',
        installationType: 'installation-type',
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
        laborValues: {},
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      };
      const result = subject.mapDiscoveryItemToComponent(item);

      expect(result).toEqual({
        catalogNumber: item.catalogNumber,
        description: item.itemDescription,
        itemId: item.id,
        itemType: item.itemType,
        manufacturerName: item.manufacturerName,
        measureType: ItemMeasureType.Length,
        labor: {
          laborHours: item.laborHours,
          laborQuantity: item.laborQuantity,
        },
        pricing: {
          unitPrice: item.unitPrice,
          priceQuantity: item.priceQuantity,
        },
        size: item.size,
        material: item.material,
        color: item.color,
        finish: item.finish,
        installationType: item.installationType,
      });
    });

    [null, undefined].forEach((testValue) => {
      it(`should not map any properties when the item specified is ${testValue}`, () => {
        const subject = TestBed.inject(ComponentPropertyMapper);
        const result = subject.mapDiscoveryItemToComponent(testValue);

        expect(result).toEqual(null);
      });
    });
  });
});
