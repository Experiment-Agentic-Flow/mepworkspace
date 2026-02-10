import { ConnectionStatus } from './connection-status';

export interface CommunicationStatusChangedPayload {
  estimateId: string; // The estimate ID associated with the communication status change
  connectionStatus: ConnectionStatus;
  selfWasParent?: boolean; // True if this window was the parent before the change
  selfWasChild?: boolean; // True if this window was the child before the change
}
