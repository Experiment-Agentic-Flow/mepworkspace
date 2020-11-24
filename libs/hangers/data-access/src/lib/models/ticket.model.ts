/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class Ticket {
  public id: string;
  public status: string;
  public job: string;
  public propertySet: Map<string, any>;
}
