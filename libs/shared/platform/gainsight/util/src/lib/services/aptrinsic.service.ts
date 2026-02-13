import { Injectable } from '@angular/core';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';

@Injectable({
  providedIn: 'root',
})
export class AptrinsicService {
  private readonly API_URL = 'https://web-sdk.aptrinsic.com/api';
  ID_KnowledgeBot: string;

  initializeGainsight(productKey: string, botId: string = null) {
    this.ID_KnowledgeBot = botId;
    window['aptrinsic'] =
      window['aptrinsic'] ||
      function () {
        (window['aptrinsic'].q = window['aptrinsic'].q || []).push(arguments);
      };
    window['aptrinsic'].p = productKey;
    window['aptrinsic'].c = { fullDomainCookie: true };
    const node = document.createElement('script');
    node.src = this.API_URL + '/aptrinsic.js?a=' + productKey;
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
      window['aptrinsic']('kcb', event, parameters);
    }
  }

  aptrinsicSetGlobalContext(globalContext : string | object) {
    if (window['aptrinsic']) {
      window['aptrinsic']('set', 'globalContext', globalContext);
    }
  }
}
