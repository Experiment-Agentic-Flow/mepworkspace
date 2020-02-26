import { LuckinsConfig } from "@hcworkspace/luckinsmodule";
import { environment } from "../../environments/environment";


export const luckinsConfig: LuckinsConfig = {

  luckinsURI: environment.luckinsURI,
  contractManagementURI: environment.contractManagementURI

}
