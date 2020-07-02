import { environment } from "../../environments/environment";
import { LuckinsConfig } from "@hcworkspace/luckinsmodule";

export const luckinsConfig: LuckinsConfig = {
  luckinsURI: environment.luckinsURI,
  pricingUpdateURI: environment.pricingUpdateURI,
  contractManagementURI: environment.contractManagementURI
}
