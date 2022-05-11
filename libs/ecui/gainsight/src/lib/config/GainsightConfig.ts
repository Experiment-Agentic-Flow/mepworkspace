export interface GainsightConfig {
  productKey: string;

  CL_ChangeDirectLaborType: string;
  NewType: string;
  WasOldFilledIn: string;
  IsNewFilledIn: string;

  CL_ChangeTax: string;
  CL_ChangeOverhead: string;
  CL_ChangeMarkup: string;
  CL_ChangeAdjustment: string;

  Activity: string;
  Level: string;
  IsChange: string;
  Value: string;

  CL_ChangeBurden: string;
  CL_ChangeFringe: string;
  TableType: string;
  AreBothPopulated: string;

  CL_ChangeCalcLaborName: string;
  RowNum: string;
  NewName: string;

  // Grid row service variables
  GridSuffix_Added: string;
  GridSuffix_Changed: string;
  Trigger: string;

  SI_MoveScheduleItems: string;
  Action: string;
  ListNum: string;

  // Drawing Upload
  DU_FileType: string;
  DU_InvalidFileType: string;

   // Bot IDs
   ID_KnowledgeBot: string;
   
}
