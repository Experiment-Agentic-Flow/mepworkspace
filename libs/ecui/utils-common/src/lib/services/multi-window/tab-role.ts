/**
 * The TabRole enum defines the possible roles that a tab/window can have in the multi-window communication system.
 * The Parent role is assigned to the main window that opens the graphical takeoff window (the child).
 * The Child role is assigned to the graphical takeoff window that is opened by the parent window.
 * The Listener role is assigned to any other windows that are open to the same estimate but are not the parent. 
 * These windows can listen to messages but cannot send messages to the parent or child window.
 */
export enum TabRole {
  Parent = 'parent',
  Child = 'child',
  Listener = 'listener'
}
