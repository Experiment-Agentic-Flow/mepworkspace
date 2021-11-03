import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

export interface WBSGridExtensionMethods extends MEPExtensionMethods {
  getForestId: () => string;
}
