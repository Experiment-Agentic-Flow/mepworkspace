import { environment } from "../../environments/environment";
import { SettingsServiceConfig } from "@hcworkspace/settings-service";

export const settingsServiceConfig: SettingsServiceConfig =
{
  settingsServiceURI: environment.companySettingsURI
}
