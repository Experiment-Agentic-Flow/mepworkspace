/*
 * Represents the connection status of a window in the multi-window communication system.
 * - Connected: The window is successfully connected and can communicate with the parent/child window.
 * - Pending: The window is in the process of establishing or reestablishing a connection.
 * - Disconnected: The window is not connected and cannot communicate with other windows.
 */
export enum ConnectionStatus {
  Connected = 'connected',
  Pending = 'pending',
  Disconnected = 'disconnected',
}
