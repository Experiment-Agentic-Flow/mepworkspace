/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

export class StateUtil {
  static findHeadingById(ids: string[], filterCategories: SearchFilterCategory[]) {
    const headingsList: string[] = [];
    let context = filterCategories;
    while (ids.length > 0) {
      const item = context.find((child) => child.id === ids[0]);
      headingsList.push(item.filterHeading);
      if (item.hasChildren) {
        context = item.children;
      }
      ids = ids.slice(1);
    }
    return headingsList;
  }
}
