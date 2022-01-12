import { CardModel } from './card-model';
import { CardType } from './card-enum';

export class TestEntity extends CardModel {}

describe('CardModel', () => {
  describe('TitleString', () => {
    it("should return 'procurementProjects.boms' for CardsType.Bom", () => {
      const testModel = new CardModel();
      testModel.type = CardType.Bom;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.TitleString).toEqual('procurementProjects.boms');
    });

    it("should return 'CardType not found' for CardsType.Orders", () => {
      const testModel = new CardModel();
      testModel.type = CardType.Orders;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.TitleString).toEqual('CardType not found');
    });

    it("should return 'CardType not found' for CardTypes.Quotes", () => {
      const testModel = new CardModel();
      testModel.type = CardType.Quotes;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.TitleString).toEqual('CardType not found');
    });
  });

  describe('ImageName', () => {
    it("should return 'bom' for CardsType.Bom", () => {
      const testModel = new CardModel();
      testModel.type = CardType.Bom;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.ImageName).toEqual('bom');
    });

    it("should return 'orders' for CardsType.Orders", () => {
      const testModel = new CardModel();
      testModel.type = CardType.Orders;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.ImageName).toEqual('orders');
    });

    it("should return 'quotes' for CardTypes.Quotes", () => {
      const testModel = new CardModel();
      testModel.type = CardType.Quotes;
      testModel.newsText = 'news text';
      testModel.totalsText = 'totals text';

      expect(testModel.ImageName).toEqual('quotes');
    });
  });
});
