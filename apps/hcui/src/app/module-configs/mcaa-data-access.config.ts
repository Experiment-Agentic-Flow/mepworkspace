import { McaaDataAccessConfig } from "@hcworkspace/hcui/mcaa/data-access";
import { environment } from "../../environments/environment";

export const mcaaDataAccessConfig: McaaDataAccessConfig = {
  mcaaWebLemURI: environment.mcaaWebLemURI,
}
