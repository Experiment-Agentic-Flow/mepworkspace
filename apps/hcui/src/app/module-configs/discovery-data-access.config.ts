import { environment } from "../../environments/environment";
import { DiscoveryDataAccessConfig } from "@hcworkspace/shared/content/provider/topaz/discovery/data-access";

export const discoveryDataAccessConfig: DiscoveryDataAccessConfig = {
  topazDiscoveryURI: environment.topazDiscoveryURI,
}
