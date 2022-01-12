import { CxuiProcurementFeatureCards } from './cxui-procurement-feature-cards';
import { FeatureCardsType } from './feature-cards-enum';

export class TestEntity extends CxuiProcurementFeatureCards {}

describe('CxuiProcurementFeatureCards', () => {
  describe('TitleString', () => {
    it("should return 'procurementProjects.boms' for CardsType.Bom", () => {
      const testModel = new CxuiProcurementFeatureCards();
      testModel.type = FeatureCardsType.Bom;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.TitleString).toEqual('procurementProjects.boms');
    });

    it("should return 'CardType not found' for CardsType.Orders", () => {
      const testModel = new CxuiProcurementFeatureCards();
      testModel.type = FeatureCardsType.Orders;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.TitleString).toEqual('CardType not found');
    });

    it("should return 'CardType not found' for CardTypes.Quotes", () => {
      const testModel = new CxuiProcurementFeatureCards();
      testModel.type = FeatureCardsType.Quotes;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.TitleString).toEqual('CardType not found');
    });
  });

  describe('ImageName', () => {
    it("should return 'bom' for CardsType.Bom", () => {
      const testModel = new CxuiProcurementFeatureCards();
      testModel.type = FeatureCardsType.Bom;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.ImageName).toEqual('bom');
    });

    it("should return 'orders' for CardsType.Orders", () => {
      const testModel = new CxuiProcurementFeatureCards();
      testModel.type = FeatureCardsType.Orders;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.ImageName).toEqual('orders');
    });

    it("should return 'quotes' for CardTypes.Quotes", () => {
      const testModel = new CxuiProcurementFeatureCards();
      testModel.type = FeatureCardsType.Quotes;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.ImageName).toEqual('quotes');
    });
  });
});
