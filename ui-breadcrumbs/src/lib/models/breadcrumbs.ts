/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Hyperlink } from './hyperlink';

// Breadcrumbs model provides support showing up to 5 levels of links with a link to your overview page
export interface Breadcrumbs {
  breadcrumbLevels: Hyperlink[];
  overviewPage: Hyperlink;
}
