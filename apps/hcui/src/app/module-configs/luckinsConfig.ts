import { LuckinsConfig } from "@hcworkspace/luckinsmodule";
import { environment } from "../../environments/environment";


export const luckinsConfig: LuckinsConfig = {
  luckinsURI: environment.luckinsURI,
  pricingUpdateURI: environment.pricingUpdateURI,
  contractManagementURI: environment.contractManagementURI
}
