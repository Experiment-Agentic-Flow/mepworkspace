import { environment } from "../../environments/environment";
import { LuckinsPriceUpdateConfig } from "@hcworkspace/luckinsmodule";

export const luckinsPriceUpdateConfig: LuckinsPriceUpdateConfig = {
  luckinsURI: environment.luckinsURI,
  pricingUpdateURI: environment.pricingUpdateURI,
}
