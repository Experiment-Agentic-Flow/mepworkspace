import { environment } from "../../environments/environment";
import { LuckinsConfig } from "@hcworkspace/shared/content-providers/luckins/data-access";


export const luckinsConfig: LuckinsConfig = {
  luckinsURI: environment.luckinsURI,
  pricingUpdateURI: environment.pricingUpdateURI,
  contractManagementURI: environment.contractManagementURI
}
