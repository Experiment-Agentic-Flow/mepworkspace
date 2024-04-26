/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface SubMenuItems {
  text: string;
  parentId?: string;
}

export interface MenuItems extends SubMenuItems {
  id?: string;
  items?: SubMenuItems[];
}
