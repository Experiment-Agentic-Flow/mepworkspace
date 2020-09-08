import { environment } from "../../environments/environment";
import { LuckinsConfig } from "@hcworkspace/luckinsmodule";

export const luckinsConfig: LuckinsConfig = {
  luckinsURI: environment.luckinsURI,
  luckinsURIv2: environment.luckinsURIv2,
  pricingUpdateURI: environment.pricingUpdateURI,
  contractManagementURI: environment.contractManagementURI
}
