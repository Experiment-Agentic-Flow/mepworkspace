import { TabRole } from './tab-role';

/*
 * The TabBroadcastMessage interface defines the structure of the messages that are sent between tabs/windows in the multi-window communication system. 
 * These messages are used to communicate the lifecycle status and properties of the tabs. 
 * The TabManager service uses this interface to send and receive messages through the BroadcastChannel API.
 */
export interface TabBroadcastMessage {
  type: 'DETECT_PRESENCE' | 'ANNOUNCE_PRESENCE' | 'END_PRESENCE' | 'SET_PROPERTIES';
  from: string;
  estimateId: string | null;
  role: TabRole | null;
}
