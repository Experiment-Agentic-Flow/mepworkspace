/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DataManagerService } from "../data-manager/data-manager.service";

// When making changes on this class, make sure they are synced with the controllers from the client project.
export class SystemManagerReceiveController {
  constructor(private readonly dataService: DataManagerService) {}

  public requestSystemProperties(): string {
    return this.dataService.getJSONDataAsString();
  }
}
