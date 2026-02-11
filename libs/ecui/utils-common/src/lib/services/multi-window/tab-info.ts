import { TabRole } from './tab-role';

export interface TabInfo {
  // The tab unique identifier, generated when the tab is created
  id: string;
  // This can be later renamed to sessionId if we find additional use cases for multi-window-communication.
  // At the moment with this name it is a lot clearer what it represents.
  estimateId: string | null;
  role: TabRole | null;
}
