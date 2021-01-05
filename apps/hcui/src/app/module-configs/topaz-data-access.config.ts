import { environment } from "../../environments/environment";
import { TopazDataAccessConfig } from "@hcworkspace/shared/content-providers/topaz/data-access";

export const topazDataAccessConfig: TopazDataAccessConfig = {
  topazURI: environment.topazURI,
  topazDB: environment.topazDB,
  topazTag: environment.topazTag
}
