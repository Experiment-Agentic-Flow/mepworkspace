import { environment } from "../../environments/environment";
import { DiscoveryDataAccessConfig } from "@hcworkspace/shared/content-providers/topaz/discovery/data-access";

export const discoveryDataAccessConfig: DiscoveryDataAccessConfig = {
  topazAssemblyCloudURI: environment.topazAssemblyCloudURI,
  topazCloudURI: environment.topazCloudURI,
}
