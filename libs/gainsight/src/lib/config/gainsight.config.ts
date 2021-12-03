import { GainsightConfig as SharedGainsightConfig } from '@hcworkspace/shared/gainsight/data-access';

export interface GainsightConfig extends SharedGainsightConfig {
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

  Action: string;
  ListNum: string;

  // Drawing Upload
  DU_FileType: string;
  DU_InvalidFileType: string;
}
