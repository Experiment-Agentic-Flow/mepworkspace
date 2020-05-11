import { ViewInfo, ViewInfoType } from './ViewInfo';

// Or base on CRUD:
// Read = Y for TWINE + User + Enterprise + Project for member
// Update = Rename + Save
// Create = New + Duplicate + SaveAs
// Delete = Y for admin + user created
export enum ViewActions {
  Rename,
  Delete, // TODO: Pick next view for current
  Duplicate,
  // Only when edited
  Save,
  SaveAs
}

// Manager for views (infos) decoupled from ViewState AND persist
export class ViewManager {
  // TODO: Logic on who can do what on which view + UTs
  // E.g. Project member can save TWINE view as project view as well as user view
  // View types: TWINE, User, Project, and Enterprise
  // View actions: Save, Save As, Duplicate, Rename, and Delete
  // When current view is edited, Save As also means setting current to saved
  // View type to action matrix:
  // Action Rename Delete Duplicate    Save SaveAs
  // TWINE  N      N      Y (to U/P/E) Y (edited)
  // User   Y      Y      Y            Y
  // Proj.  
  // Enter.
  // Project/Enterpise admin vs. normal user
  // Inter-project, personal vs. normal projects, project and estimate (belong to) hence view relationship
  // Questions:
  // 1. Can a user save a higher view to lower one like project to user?
  // 2. Can a TWINE view be deleted?

  // Or other credentials; to get views
  userEmail: string;
  // Need enterprise role/project permissions to determine save-as view types
  isEnterpriseAdmin = false;
  // Project ID (TWINE or TC) to admin/user map
  projectRoles: {[projectId: string] : boolean} = {};

  // This shows/hides menu items of a view
  canAct(action: ViewActions, view: ViewInfo): boolean {
    switch (view.type)
     {
      case ViewInfoType.TrimbleSupplied:
        return !view.changedByUser && action == ViewActions.Duplicate || (view.changedByUser && (action == ViewActions.Save || action == ViewActions.SaveAs));
      case ViewInfoType.User:
        return true;
     }
    return false;
  }

  canSaveAs(view: ViewInfo, nextType: ViewInfoType): boolean {
    switch (view.type) {
      case ViewInfoType.TrimbleSupplied:
        // TODO: Others
        return nextType == ViewInfoType.User;
      case ViewInfoType.User:
        // TODO: Others
        return nextType == ViewInfoType.User;
    }
  }
}