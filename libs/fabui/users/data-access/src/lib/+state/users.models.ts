//--- move/organize in model folder ---


/*

User.role should be an array
- multiple roles should be possible: (permissions for "machine operator" and "forklift driver" for example can be cummulated)
- some permissions will be common to both roles, some will be specific to one of the roles
- the end result is the union of all permissions from all roles assigned to the user (unique permissions only, no duplicates)
- roles can be hierarchical (a "warehouse manager" role can include all permissions of "machine operator" and "forklift driver" roles for example)
- therefore, User.role should be an array of strings (role names/slugs/ids)


!!! Design a flexible role/permission system !!!


Permissions can be defined in a separate interface
- they should be organized by functional areas (project management, inventory management, user management, reporting, etc.)
- each functional area can have specific permissions (view, edit, delete, create, etc.)
- this allows for fine-grained control over what actions a user can perform based on their assigned roles

Example:
Permissions = {
  Projects: {
    canView: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canCreate: boolean;
  };
  Inventory: {
    canView: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canCreate: boolean;
  };
  //etc...
}

!!!!!!!!!!!!!!!!!!!!!!!!
This file shouldn't be used right now, but it's here for future use when models are actually defined properly
*/


export interface ProjectPermissions {
  canEdit?: boolean;
  canDelete?: boolean;
  canView?: boolean;
  [key: string]: any;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}
