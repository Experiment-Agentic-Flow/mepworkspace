import { environment } from "../../environments/environment";
import { LuckinsDataAccessConfig } from "@hcworkspace/hcui/content-providers/luckins/data-access";

export const luckinsDataAccessConfig: LuckinsDataAccessConfig = {
  luckinsURI: environment.luckinsURI,
};
