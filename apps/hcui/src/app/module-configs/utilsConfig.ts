import { UtilsConfig } from "@hcworkspace/utils-common";
import { environment } from "../../environments/environment";
// import * as version from '../../version.json';


export const utilsConfig: UtilsConfig = {
    production : environment.production,
  }
