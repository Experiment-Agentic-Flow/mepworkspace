import { KEY_BINDING_ACTION } from '@hcworkspace/data-models/estimate-models';

export type KeyboardShortcuts = {
  [key in KEY_BINDING_ACTION]?: string;
}
