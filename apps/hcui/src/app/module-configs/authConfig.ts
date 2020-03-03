import { AuthConfig } from "libs/authenticate/src/lib/config/auth.config";
import { environment } from "../../environments/environment";

export const authConfig: AuthConfig =
{
  mcaaWebLemURI: environment.mcaaWebLemURI,
  ampURI: environment.ampURI,
  contractManagementAppURI: environment.contractManagementAppURI
}
