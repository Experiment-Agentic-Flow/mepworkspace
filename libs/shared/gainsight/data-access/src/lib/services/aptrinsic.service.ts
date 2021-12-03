import { Injectable, Inject } from '@angular/core';
import { GainsightConfigService } from '../config/gainsight.config';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/gainsight/model';
import { GainsightConfig } from '../config/gainsight.config';

@Injectable({
  providedIn: 'root',
})
export class AptrinsicService {
  apiUri = 'https://web-sdk.aptrinsic.com/api';

  ID_KnowledgeBot: string;

  constructor(@Inject(GainsightConfigService) protected config: GainsightConfig) {
    this.ID_KnowledgeBot = config.ID_KnowledgeBot;
  }

  initializeGainsight() {
    window['aptrinsic'] =
      window['aptrinsic'] ||
      function () {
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
