import { environment } from "../../environments/environment";
import { LuckinsDataAccessConfig } from "@hcworkspace/shared/content-providers/luckins/data-access";

export const luckinsContentConfig: LuckinsDataAccessConfig = {
  luckinsURI: environment.luckinsURI,
  contractManagementURI: environment.contractManagementURI
}
