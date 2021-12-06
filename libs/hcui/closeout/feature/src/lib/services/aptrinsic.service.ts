import { Inject, Injectable } from '@angular/core';
import { AptrinsicService as SharedAptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { GainsightConfig } from '../config/gainsight.config';
import { GainsightConfigService } from './GainsightConfigService';

@Injectable({
  providedIn: 'root',
})
export class AptrinsicService extends SharedAptrinsicService {
  apiUri = 'https://web-sdk.aptrinsic.com/api';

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

  // Bot IDs
  ID_KnowledgeBot: string;

  constructor(@Inject(GainsightConfigService) protected config: GainsightConfig) {
    super(config);

    this.CL_ChangeDirectLaborType = config.CL_ChangeDirectLaborType;
    this.NewType = config.NewType;
    this.WasOldFilledIn = config.WasOldFilledIn;
    this.IsNewFilledIn = config.IsNewFilledIn;

    this.CL_ChangeTax = config.CL_ChangeTax;
    this.CL_ChangeOverhead = config.CL_ChangeOverhead;
    this.CL_ChangeMarkup = config.CL_ChangeMarkup;
    this.CL_ChangeAdjustment = config.CL_ChangeAdjustment;

    this.Activity = config.Activity;
    this.Level = config.Level;
    this.IsChange = config.IsChange;
    this.Value = config.Value;

    this.CL_ChangeBurden = config.CL_ChangeBurden;
    this.CL_ChangeFringe = config.CL_ChangeFringe;
    this.TableType = config.TableType;
    this.AreBothPopulated = config.AreBothPopulated;

    this.CL_ChangeCalcLaborName = config.CL_ChangeCalcLaborName;
    this.RowNum = config.RowNum;
    this.NewName = config.NewName;

    // Grid row service variables
    this.GridSuffix_Added = config.GridSuffix_Added;
    this.GridSuffix_Changed = config.GridSuffix_Changed;
    this.Trigger = config.Trigger;
    this.Action = config.Action;
    this.ListNum = config.ListNum;

    // Drawing Upload
    this.DU_FileType = config.DU_FileType;
    this.DU_InvalidFileType = config.DU_InvalidFileType;

    // Bot IDs
    this.ID_KnowledgeBot = config.ID_KnowledgeBot;
  }
}
