/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class Entity {
  public id: number;
  public propertySet: Map<string, any>;

  static fromObject<T extends Entity>(data: object, TCreator: new () => T) {
    const instance = Object.assign(new TCreator(), data);
    instance.propertySet = new Map(Object.entries(data['propertySet']));
    return instance;
  }
}
