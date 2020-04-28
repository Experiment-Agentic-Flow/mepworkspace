/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Issue } from './issue';

export interface UniqueIssue extends Issue {
    uniqueId: number;
}
