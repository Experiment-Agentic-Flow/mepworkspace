import { PriceUpdateUtils } from "./price-update.util";
import { browser } from "protractor";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";

it('should set the thing', async () => {
  await loginIfUserIsNotAlreadyLoggedIn();

  const priceUpdater = new PriceUpdateUtils( );
  await priceUpdater.markForPriceUpdate('1de59a94-1215-46b1-9661-9ba3a0e5b9f4');
});