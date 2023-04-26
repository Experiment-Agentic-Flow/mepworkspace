import { HcuiTakeoffCustomItemsFeatureModule } from './hcui-takeoff-custom-items-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Hcui Takeoff CustomItems Feature transloco scope', () => {
  beforeEach(() => {
    HcuiTakeoffCustomItemsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const grid = [
      'source',
      'catalogueNumber',
      'itemDescription',
      'material',
      'itemIs',
      'itemType',
      'manufacturer',
      'quantityIs',
      'size',
      'quantity',
      'price',
      'discountMultiplier',
      'labor',
      'hrs',
      'priceLaborUnit',
      'priceUnit',
      'laborUnit',
      'netPrice',
      'pricePer',
      'totalPrice',
      'totalLabor',
      'priceQuantity',
      'laborQuantity',
      'noData',
      'noDataText',
      'count',
      'length',
      'workBreakdown',
      'drawing',
      'noDrawing',
      'attachments',
      'origin',
    ];
    const customItem = ['takeoff', 'createItem'];

    ['en-US', 'en-GB', 'de', 'fr'].forEach((value) =>
      it(`should check translation strings for (${value})`, async () => {
        const result = await scopeLoader['de']();
        expect(Object.keys(result.grid)).toEqual(grid);
        expect(Object.keys(result.customItem)).toEqual(customItem);
      })
    );
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      HcuiTakeoffCustomItemsFeatureModule.overrideTranslations({
        'en-US': {
          grid: {
            catalogueNumber: 'catalogueNumber-US',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.grid.catalogueNumber).toEqual('catalogueNumber-US');
    });

    it('should not override value when UK translation called', async () => {
      HcuiTakeoffCustomItemsFeatureModule.overrideTranslations({
        'en-US': {
          grid: {
            catalogueNumber: 'catalogueNumber_us',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.grid.catalogueNumber).not.toEqual('Catalog Number');
    });
  });
});
