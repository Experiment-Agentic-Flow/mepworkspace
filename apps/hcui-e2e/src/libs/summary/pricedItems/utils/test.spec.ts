import { PriceUpdateUtils } from "./price-update.util";
import { browser } from "protractor";

it('should set the thing', async () => {
  const priceUpdater = new PriceUpdateUtils( );
  await priceUpdater.markForPriceUpdate(
    browser.params.seedLogin.username,
    browser.params.seedLogin.password, 
    browser.params.seedLogin.customerId,
    '96ac041f-2a22-4ce7-b88f-6e1eda6cc7ff');
});