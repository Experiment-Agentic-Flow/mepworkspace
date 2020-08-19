import { Injectable, Inject } from '@angular/core';
import { GainsightConfigService } from './GainsightConfigService';
import { GainsightAccount, GainsightUser } from '../models/gainsight-models';
import { GainsightConfig } from '../config/GainsightConfig';

@Injectable({
  providedIn: 'root'
})
export class AptrinsicService {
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

  SI_MoveScheduleItems: string;
  Action: string;
  ListNum: string;

  // Drawing Upload
  DU_FileType: string;
  DU_InvalidFileType: string;

  // Bot IDs
  ID_KnowledgeBot: string;

  constructor(@Inject(GainsightConfigService) private config: GainsightConfig) {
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

    this.SI_MoveScheduleItems = config.SI_MoveScheduleItems;
    this.Action = config.Action;
    this.ListNum = config.ListNum;

    // Drawing Upload
    this.DU_FileType = config.DU_FileType;
    this.DU_InvalidFileType = config.DU_InvalidFileType;

    // Bot IDs
    this.ID_KnowledgeBot = config.ID_KnowledgeBot;
  }

  initializeGainsight() {
    window['aptrinsic'] =
      window['aptrinsic'] ||
      function() {
        (window['aptrinsic'].q = window['aptrinsic'].q || []).push(arguments);
      };
    window['aptrinsic'].p = this.config.productKey;
    const node = document.createElement('script');
    node.src = this.apiUri + '/aptrinsic.js?a=' + this.config.productKey;
    node.type = 'text/javascript';
    node.async = true;
    document.getElementsByTagName('head')[0].appendChild(node);
  }

  aptrinsicTrack(event, parameters) {
    if (window['aptrinsic']) {
      window['aptrinsic']('track', event, parameters);
    }
  }

  aptrinsicIdentify(user: GainsightUser, account: GainsightAccount) {
    if (window['aptrinsic']) {
      window['aptrinsic']('identify', user, account);
    }
  }

  aptrinsicBot(event, parameters?) {
    if (window['aptrinsic']) {
      window['aptrinsic']('bot', event, parameters);
    }
  }
}
