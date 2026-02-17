/*
 * Represents a message sent between windows in the multi-window communication system.
 * - recipientId: The unique identifier of the target window that should receive the message.
 * - event: A string representing the type of event or action that the message is associated with.
 * - data: Optional additional data that can be included with the message to provide context or information related to the event.
 * - senderId: The unique identifier of the window that is sending the message, allowing the recipient to identify the source of the message.
 */
export interface MultiWindowMessage {
  recipientId: string;
  event: string;
  data?: any;
  senderId: string;
}
