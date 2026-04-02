import { Injectable } from '@angular/core';
import { WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/model';

@Injectable()
export class WebStorageDataAccessConfig {
  contexts: WebStorageContext<unknown>[] = [];
  keyPrefix: string = 'fabui.';
}