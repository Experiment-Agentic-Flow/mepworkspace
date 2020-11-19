/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Entity } from './entity.model';

export class TestEntity extends Entity {}

describe('Entity model', () => {
  it('fromObject should instantiate', () => {
    const testObject = { id: 10, propertySet: { DeviceId: 11 } };
    const instance = Entity.fromObject<TestEntity>(testObject, TestEntity);
    expect(instance).toBeTruthy();
    expect(instance.id).toBe(10);
    expect(instance.propertySet).toBeTruthy();
    expect(instance.propertySet instanceof Map).toBe(true);
    expect(instance.propertySet.get('DeviceId')).toBe(11);
  });
});
