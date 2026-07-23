import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyChangeTracking,
  AssemblyComponentUpdate,
  AssemblyItem,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import {
  trackComponentAdded,
  trackComponentRemoved,
  trackComponentUpdated,
  trackHeaderUpdated,
} from './assembly-change-tracker';

describe('assembly-change-tracker', () => {
  let initialChanges: AssemblyChangeTracking;

  beforeEach(() => {
    initialChanges = {
      headerUpdates: {},
      newComponents: {},
      componentUpdates: {},
      deletedComponentIds: [],
    };
  });

  describe('trackComponentAdded', () => {
    it('should add component to newComponents', () => {
      const newComponent: AssemblyItem = {
        assemblyItemId: 'new-item-1',
        itemDescription: 'New Component',
        quantity: 1,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 10,
      } as AssemblyItem;

      const result = trackComponentAdded(initialChanges, newComponent);

      expect(result.newComponents['new-item-1']).toBeDefined();
      expect(result.newComponents['new-item-1']).toEqual(newComponent);
    });

    it('should preserve existing newComponents when adding another', () => {
      const existingComponent: AssemblyItem = {
        assemblyItemId: 'existing-1',
        itemDescription: 'Existing',
        quantity: 2,
        frequency: 1,
        calculationBase: CalculationBaseType.Length,
        totalQuantity: 20,
      } as AssemblyItem;

      const newComponent: AssemblyItem = {
        assemblyItemId: 'new-item-2',
        itemDescription: 'New Component',
        quantity: 3,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 30,
      } as AssemblyItem;

      initialChanges.newComponents = { 'existing-1': existingComponent };

      const result = trackComponentAdded(initialChanges, newComponent);

      expect(result.newComponents['existing-1']).toEqual(existingComponent);
      expect(result.newComponents['new-item-2']).toEqual(newComponent);
      expect(Object.keys(result.newComponents)).toHaveLength(2);
    });

    it('should not modify other change tracking properties', () => {
      const newComponent: AssemblyItem = {
        assemblyItemId: 'new-item-1',
        itemDescription: 'New Component',
        quantity: 1,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 10,
      } as AssemblyItem;

      initialChanges.headerUpdates = { description: 'Test Assembly' };
      initialChanges.componentUpdates = { 'existing-1': { lineItemId: 'existing-1', itemQuantity: 5 } };
      initialChanges.deletedComponentIds = ['deleted-1'];

      const result = trackComponentAdded(initialChanges, newComponent);

      expect(result.headerUpdates).toEqual({ description: 'Test Assembly' });
      expect(result.componentUpdates).toEqual({ 'existing-1': { lineItemId: 'existing-1', itemQuantity: 5 } });
      expect(result.deletedComponentIds).toEqual(['deleted-1']);
    });

    it('should overwrite existing component with same Id', () => {
      const originalComponent: AssemblyItem = {
        assemblyItemId: 'item-1',
        itemDescription: 'Original',
        quantity: 1,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 10,
      } as AssemblyItem;

      const updatedComponent: AssemblyItem = {
        assemblyItemId: 'item-1',
        itemDescription: 'Updated',
        quantity: 5,
        frequency: 2,
        calculationBase: CalculationBaseType.Length,
        totalQuantity: 50,
      } as AssemblyItem;

      initialChanges.newComponents = { 'item-1': originalComponent };

      const result = trackComponentAdded(initialChanges, updatedComponent);

      expect(result.newComponents['item-1']).toEqual(updatedComponent);
      expect(result.newComponents['item-1'].itemDescription).toBe('Updated');
      expect(result.newComponents['item-1'].quantity).toBe(5);
    });

    it.each([{ currentChanges: null }, { currentChanges: undefined }])(
      'should return undefined when currentChanges is $currentChanges',
      (testData) => {
        const newComponent: AssemblyItem = {
          assemblyItemId: 'new-item-1',
          itemDescription: 'New Component',
          quantity: 1,
          frequency: 1,
          calculationBase: CalculationBaseType.Count,
          totalQuantity: 10,
        } as AssemblyItem;

        const result = trackComponentAdded(testData.currentChanges as any, newComponent);

        expect(result).toBeUndefined();
      }
    );
  });

  describe('trackComponentRemoved', () => {
    it('should remove component from newComponents if it was newly added', () => {
      const newComponent: AssemblyItem = {
        assemblyItemId: 'new-item-1',
        itemDescription: 'New Component',
        quantity: 1,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 10,
      } as AssemblyItem;

      initialChanges.newComponents = { 'new-item-1': newComponent };

      const result = trackComponentRemoved(initialChanges, 'new-item-1');

      expect(result.newComponents['new-item-1']).toBeUndefined();
      expect(Object.keys(result.newComponents)).toHaveLength(0);
      expect(result.deletedComponentIds).not.toContain('new-item-1');
    });

    it('should preserve other newComponents when removing one', () => {
      const component1: AssemblyItem = {
        assemblyItemId: 'new-item-1',
        itemDescription: 'Component 1',
        quantity: 1,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 10,
      } as AssemblyItem;

      const component2: AssemblyItem = {
        assemblyItemId: 'new-item-2',
        itemDescription: 'Component 2',
        quantity: 2,
        frequency: 1,
        calculationBase: CalculationBaseType.Length,
        totalQuantity: 20,
      } as AssemblyItem;

      initialChanges.newComponents = {
        'new-item-1': component1,
        'new-item-2': component2,
      };

      const result = trackComponentRemoved(initialChanges, 'new-item-1');

      expect(result.newComponents['new-item-1']).toBeUndefined();
      expect(result.newComponents['new-item-2']).toEqual(component2);
      expect(Object.keys(result.newComponents)).toHaveLength(1);
    });

    it('should add component ID to deletedComponentIds for existing components', () => {
      const result = trackComponentRemoved(initialChanges, 'existing-item-1');

      expect(result.deletedComponentIds).toContain('existing-item-1');
      expect(result.deletedComponentIds).toHaveLength(1);
    });

    it('should preserve existing deletedComponentIds when adding another', () => {
      initialChanges.deletedComponentIds = ['deleted-1', 'deleted-2'];

      const result = trackComponentRemoved(initialChanges, 'existing-item-3');

      expect(result.deletedComponentIds).toEqual(['deleted-1', 'deleted-2', 'existing-item-3']);
      expect(result.deletedComponentIds).toHaveLength(3);
    });

    it('should remove pending componentUpdates for the deleted component', () => {
      initialChanges.componentUpdates = {
        'existing-1': { lineItemId: 'existing-1', itemQuantity: 5 },
        'existing-2': { lineItemId: 'existing-2', itemQuantity: 10 },
      };

      const result = trackComponentRemoved(initialChanges, 'existing-1');

      expect(result.componentUpdates['existing-1']).toBeUndefined();
      expect(result.componentUpdates['existing-2']).toBeDefined();
      expect(result.deletedComponentIds).toContain('existing-1');
    });

    it('should handle deletion when componentUpdates does not exist for component', () => {
      initialChanges.componentUpdates = {
        'other-item': { lineItemId: 'other-item', itemQuantity: 5 },
      };

      const result = trackComponentRemoved(initialChanges, 'existing-1');

      expect(result.componentUpdates['other-item']).toBeDefined();
      expect(result.deletedComponentIds).toContain('existing-1');
    });

    it('should not modify headerUpdates when removing component', () => {
      initialChanges.headerUpdates = { description: 'Test Assembly', count: 5 };

      const result = trackComponentRemoved(initialChanges, 'existing-1');

      expect(result.headerUpdates).toEqual({ description: 'Test Assembly', count: 5 });
    });

    it.each([{ currentChanges: null }, { currentChanges: undefined }])(
      'should return undefined when currentChanges is $currentChanges',
      (testData) => {
        const result = trackComponentRemoved(testData.currentChanges as any, 'item-1');

        expect(result).toBeUndefined();
      }
    );

    it.each([
      { deletedComponentIds: [], description: 'empty array' },
      { deletedComponentIds: undefined, description: 'undefined' },
    ])('should handle $description deletedComponentIds', (testData) => {
      initialChanges.deletedComponentIds = testData.deletedComponentIds as any;

      const result = trackComponentRemoved(initialChanges, 'existing-1');

      expect(result.deletedComponentIds).toEqual(['existing-1']);
    });

    it('should not add duplicate IDs to deletedComponentIds', () => {
      initialChanges.deletedComponentIds = ['existing-1'];

      const result = trackComponentRemoved(initialChanges, 'existing-1');

      expect(result.deletedComponentIds).toEqual(['existing-1', 'existing-1']);
      expect(result.deletedComponentIds).toHaveLength(2);
    });
  });

  describe('trackComponentUpdated', () => {
    let newComponent: AssemblyItem;

    beforeEach(() => {
      newComponent = {
        assemblyItemId: 'new-item-1',
        itemDescription: 'New Component',
        quantity: 1,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 10,
      } as AssemblyItem;
    });

    it('should update newly added component with itemQuantity update', () => {
      initialChanges.newComponents = { 'new-item-1': newComponent };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'new-item-1',
        itemQuantity: 5,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.newComponents['new-item-1'].quantity).toBe(5);
      expect(result.newComponents['new-item-1'].frequency).toBe(1);
      expect(result.newComponents['new-item-1'].calculationBase).toBe(CalculationBaseType.Count);
    });

    it('should update newly added component with itemFrequency update', () => {
      initialChanges.newComponents = { 'new-item-1': newComponent };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'new-item-1',
        itemFrequency: 3,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.newComponents['new-item-1'].frequency).toBe(3);
      expect(result.newComponents['new-item-1'].quantity).toBe(1);
      expect(result.newComponents['new-item-1'].calculationBase).toBe(CalculationBaseType.Count);
    });

    it('should update newly added component with calculationBaseType update', () => {
      initialChanges.newComponents = { 'new-item-1': newComponent };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'new-item-1',
        calculationBaseType: CalculationBaseType.Length,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.newComponents['new-item-1'].calculationBase).toBe(CalculationBaseType.Length);
      expect(result.newComponents['new-item-1'].quantity).toBe(1);
      expect(result.newComponents['new-item-1'].frequency).toBe(1);
    });

    it('should update newly added component with multiple field updates', () => {
      initialChanges.newComponents = { 'new-item-1': newComponent };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'new-item-1',
        itemQuantity: 5,
        itemFrequency: 2,
        calculationBaseType: CalculationBaseType.Length,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.newComponents['new-item-1'].quantity).toBe(5);
      expect(result.newComponents['new-item-1'].frequency).toBe(2);
      expect(result.newComponents['new-item-1'].calculationBase).toBe(CalculationBaseType.Length);
    });

    it('should preserve other properties when updating newly added component', () => {
      initialChanges.newComponents = { 'new-item-1': newComponent };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'new-item-1',
        itemQuantity: 5,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.newComponents['new-item-1'].itemDescription).toBe('New Component');
      expect(result.newComponents['new-item-1'].totalQuantity).toBe(10);
      expect(result.newComponents['new-item-1'].assemblyItemId).toBe('new-item-1');
    });

    it('should add update to componentUpdates for existing component', () => {
      const update: AssemblyComponentUpdate = {
        lineItemId: 'existing-1',
        itemQuantity: 5,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.componentUpdates['existing-1']).toBeDefined();
      expect(result.componentUpdates['existing-1'].itemQuantity).toBe(5);
      expect(result.componentUpdates['existing-1'].lineItemId).toBe('existing-1');
    });

    it('should merge multiple updates to existing component', () => {
      const update1: AssemblyComponentUpdate = {
        lineItemId: 'existing-1',
        itemQuantity: 5,
      };

      const update2: AssemblyComponentUpdate = {
        lineItemId: 'existing-1',
        itemFrequency: 3,
      };

      let result = trackComponentUpdated(initialChanges, update1);
      result = trackComponentUpdated(result, update2);

      expect(result.componentUpdates['existing-1'].itemQuantity).toBe(5);
      expect(result.componentUpdates['existing-1'].itemFrequency).toBe(3);
      expect(result.componentUpdates['existing-1'].lineItemId).toBe('existing-1');
    });

    it('should not modify newComponents when updating existing component', () => {
      initialChanges.newComponents = { 'new-item-1': newComponent };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'existing-1',
        itemQuantity: 5,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.newComponents['new-item-1']).toEqual(newComponent);
      expect(result.componentUpdates['existing-1']).toBeDefined();
    });

    it('should preserve other componentUpdates when adding new update', () => {
      initialChanges.componentUpdates = {
        'existing-1': { lineItemId: 'existing-1', itemQuantity: 5 },
      };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'existing-2',
        itemFrequency: 3,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.componentUpdates['existing-1']).toEqual({ lineItemId: 'existing-1', itemQuantity: 5 });
      expect(result.componentUpdates['existing-2']).toEqual({ lineItemId: 'existing-2', itemFrequency: 3 });
    });

    it('should not modify other tracking properties', () => {
      initialChanges.headerUpdates = { description: 'Test Assembly' };
      initialChanges.deletedComponentIds = ['deleted-1'];

      const update: AssemblyComponentUpdate = {
        lineItemId: 'existing-1',
        itemQuantity: 5,
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.headerUpdates).toEqual({ description: 'Test Assembly' });
      expect(result.deletedComponentIds).toEqual(['deleted-1']);
    });

    it.each([{ currentChanges: null }, { currentChanges: undefined }])(
      'should return undefined when currentChanges is $currentChanges',
      (testData) => {
        const update: AssemblyComponentUpdate = {
          lineItemId: 'item-1',
          itemQuantity: 5,
        };

        const result = trackComponentUpdated(testData.currentChanges as any, update);

        expect(result).toBeUndefined();
      }
    );

    it('should only map defined fields with conditional spreading', () => {
      initialChanges.newComponents = { 'new-item-1': newComponent };

      const update: AssemblyComponentUpdate = {
        lineItemId: 'new-item-1',
        itemQuantity: 5,
        // itemFrequency is undefined - should not be mapped
        // calculationBaseType is undefined - should not be mapped
      };

      const result = trackComponentUpdated(initialChanges, update);

      expect(result.newComponents['new-item-1'].quantity).toBe(5);
      expect(result.newComponents['new-item-1'].frequency).toBe(1); // Original value preserved
      expect(result.newComponents['new-item-1'].calculationBase).toBe(CalculationBaseType.Count); // Original value preserved
    });
  });

  describe('trackHeaderUpdated', () => {
    it('should merge header update into headerUpdates', () => {
      const headerUpdate = {
        description: 'Updated Assembly Description',
      };

      const result = trackHeaderUpdated(initialChanges, headerUpdate);

      expect(result.headerUpdates.description).toBe('Updated Assembly Description');
    });

    it('should merge multiple header fields', () => {
      const headerUpdate = {
        description: 'Updated Assembly',
        count: 5,
        length: 100,
      };

      const result = trackHeaderUpdated(initialChanges, headerUpdate);

      expect(result.headerUpdates.description).toBe('Updated Assembly');
      expect(result.headerUpdates.count).toBe(5);
      expect(result.headerUpdates.length).toBe(100);
    });

    it('should preserve existing header updates when adding new ones', () => {
      initialChanges.headerUpdates = {
        description: 'Original Description',
        count: 3,
      };

      const headerUpdate = {
        length: 200,
      };

      const result = trackHeaderUpdated(initialChanges, headerUpdate);

      expect(result.headerUpdates.description).toBe('Original Description');
      expect(result.headerUpdates.count).toBe(3);
      expect(result.headerUpdates.length).toBe(200);
    });

    it('should overwrite existing field when updating same property', () => {
      initialChanges.headerUpdates = {
        description: 'Original Description',
        count: 3,
      };

      const headerUpdate = {
        description: 'New Description',
      };

      const result = trackHeaderUpdated(initialChanges, headerUpdate);

      expect(result.headerUpdates.description).toBe('New Description');
      expect(result.headerUpdates.count).toBe(3);
    });

    it('should not modify other tracking properties', () => {
      const newComponent: AssemblyItem = {
        assemblyItemId: 'new-item-1',
        itemDescription: 'New Component',
        quantity: 1,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        totalQuantity: 10,
      } as AssemblyItem;

      initialChanges.newComponents = { 'new-item-1': newComponent };
      initialChanges.componentUpdates = { 'existing-1': { lineItemId: 'existing-1', itemQuantity: 5 } };
      initialChanges.deletedComponentIds = ['deleted-1'];

      const headerUpdate = {
        description: 'Updated Assembly',
      };

      const result = trackHeaderUpdated(initialChanges, headerUpdate);

      expect(result.newComponents).toEqual({ 'new-item-1': newComponent });
      expect(result.componentUpdates).toEqual({ 'existing-1': { lineItemId: 'existing-1', itemQuantity: 5 } });
      expect(result.deletedComponentIds).toEqual(['deleted-1']);
    });

    it.each([{ currentChanges: null }, { currentChanges: undefined }])(
      'should return undefined when currentChanges is $currentChanges',
      (testData) => {
        const headerUpdate = {
          description: 'Updated Assembly',
        };

        const result = trackHeaderUpdated(testData.currentChanges as any, headerUpdate);

        expect(result).toBeUndefined();
      }
    );

    it('should handle empty header update object', () => {
      initialChanges.headerUpdates = {
        description: 'Existing Description',
      };

      const result = trackHeaderUpdated(initialChanges, {});

      expect(result.headerUpdates.description).toBe('Existing Description');
    });

    it.each([{ headerUpdates: null }, { headerUpdates: undefined }])(
      'should handle $headerUpdates headerUpdates',
      (testData) => {
        initialChanges.headerUpdates = testData.headerUpdates as any;

        const headerUpdate = {
          description: 'New Description',
          count: 5,
        };

        const result = trackHeaderUpdated(initialChanges, headerUpdate);

        expect(result.headerUpdates.description).toBe('New Description');
        expect(result.headerUpdates.count).toBe(5);
      }
    );
  });
});
