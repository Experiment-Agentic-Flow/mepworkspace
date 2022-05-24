import { environment } from "../../environments/environment";
import { GainsightConfig } from "@hcworkspace/ecui/gainsight";

export const gainsightConfig: GainsightConfig = {
  productKey: environment.aptrinsicKey,

  CL_ChangeDirectLaborType: "Closeout - Change Direct Labor Type",
  NewType: "NewType",
  WasOldFilledIn: "Was Old Filled In",
  IsNewFilledIn: "Is New Filled In",

  CL_ChangeTax: "Closeout - Change Tax",
  CL_ChangeOverhead: "Closeout - Change Overhead",
  CL_ChangeMarkup: "Closeout - Change Markup",
  CL_ChangeAdjustment: "Closeout - Change Adjustment",

  Activity: "Activity",
  Level: "Level",
  IsChange: "Is Change",
  Value: "Value",

  CL_ChangeBurden: "Closeout - Change Burden",
  CL_ChangeFringe: "Closeout - Change Fringe",
  TableType: "Table Type",
  AreBothPopulated: "Are Both Populated",

  CL_ChangeCalcLaborName: "Closeout - Change Calculated Labor Name",
  RowNum: "Row #",
  NewName: "New Name",

  // Grid row service variables
  GridSuffix_Added: 'Added',
  GridSuffix_Changed: 'Changed',
  Trigger: 'Trigger',

  SI_MoveScheduleItems: "Schedule List Assign To System",
  Action: "Action",
  ListNum: "# Lists",

  // Drawing Upload
  DU_FileType: "DrawingFileType",
  DU_InvalidFileType: "Non-PDF Drawing Uploaded",

  // Bot IDs
  ID_KnowledgeBot: null, // not currently being used, resolves to default knowledge bot
}