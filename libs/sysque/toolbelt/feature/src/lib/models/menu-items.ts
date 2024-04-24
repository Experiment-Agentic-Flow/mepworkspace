/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface SubMenuItems 
{
    text:string;
}

export interface MenuItems extends SubMenuItems {
    items?: SubMenuItems[];
}