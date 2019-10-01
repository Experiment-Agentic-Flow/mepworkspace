/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Hyperlink } from './hyperlink';

// Breadcrumbs model provides support showing up to 5 levels of links with an optional link to your overview page
// Declare overview as undefined if you don't want it to appear in the view
export interface Breadcrumbs {
  breadcrumbLevels: Hyperlink[];
  overviewPage: Hyperlink;
}
