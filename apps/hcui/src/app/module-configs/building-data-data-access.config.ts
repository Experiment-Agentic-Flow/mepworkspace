import { BuildingDataDataAccessConfig } from "@hcworkspace/shared/content-providers/building-data/data-access";
import { environment } from "../../environments/environment";

export const buildingDataDataAccessConfig: BuildingDataDataAccessConfig = {
  buildingDataURI: environment.consumerURI,
}
