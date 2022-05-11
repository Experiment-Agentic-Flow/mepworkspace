import { Injectable, Inject } from '@angular/core';
import { GainsightConfigService } from './GainsightConfigService';
import { GainsightAccount, GainsightUser } from '../models/gainsight-models';
import { GainsightConfig } from '../config/GainsightConfig';

@Injectable({
  providedIn: 'root',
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

  constructor(@Inject(GainsightConfigService) private constants: GainsightConfig) {
    this.CL_ChangeDirectLaborType = constants.CL_ChangeDirectLaborType;
    this.NewType = constants.NewType;
    this.WasOldFilledIn = constants.WasOldFilledIn;
    this.IsNewFilledIn = constants.IsNewFilledIn;

    this.CL_ChangeTax = constants.CL_ChangeTax;
    this.CL_ChangeOverhead = constants.CL_ChangeOverhead;
    this.CL_ChangeMarkup = constants.CL_ChangeMarkup;
    this.CL_ChangeAdjustment = constants.CL_ChangeAdjustment;

    this.Activity = constants.Activity;
    this.Level = constants.Level;
    this.IsChange = constants.IsChange;
    this.Value = constants.Value;

    this.CL_ChangeBurden = constants.CL_ChangeBurden;
    this.CL_ChangeFringe = constants.CL_ChangeFringe;
    this.TableType = constants.TableType;
    this.AreBothPopulated = constants.AreBothPopulated;

    this.CL_ChangeCalcLaborName = constants.CL_ChangeCalcLaborName;
    this.RowNum = constants.RowNum;
    this.NewName = constants.NewName;

    // Grid row service variables
    this.GridSuffix_Added = constants.GridSuffix_Added;
    this.GridSuffix_Changed = constants.GridSuffix_Changed;
    this.Trigger = constants.Trigger;

    this.SI_MoveScheduleItems = constants.SI_MoveScheduleItems;
    this.Action = constants.Action;
    this.ListNum = constants.ListNum;

    // Drawing Upload
    this.DU_FileType = constants.DU_FileType;
    this.DU_InvalidFileType = constants.DU_InvalidFileType;

    // Bot IDs
    this.ID_KnowledgeBot = constants.ID_KnowledgeBot;
  }
  initializeGainsight() {
    window['aptrinsic'] =
      window['aptrinsic'] ||
      function () {
        (window['aptrinsic'].q = window['aptrinsic'].q || []).push(arguments);
      };
    window['aptrinsic'].p = this.constants.productKey;
    const node = document.createElement('script');
    node.src = this.apiUri + '/aptrinsic.js?a=' + this.constants.productKey;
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
