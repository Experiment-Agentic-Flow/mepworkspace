/**
 * Focused spec for the remapElementIds handler (viewer identity migration,
 * FAB-611 §8.3): lazy re-key of legacy numeric composite element ids to GUID
 * composites across every state holder of element ids.
 */
import { IFabItem } from '../../models/assembly.model';
import * as AssemblyActions from './assembly.actions';
import { assemblyReducer, initialAssemblyState, AssemblyState } from './assembly.reducer';

describe('assemblyReducer - remapElementIds', () => {
  const aliases = [
    { from: 'm1.trb-379', to: 'm1.trb-gA' },
    { from: 'm1.trb-42', to: 'm1.trb-gB' },
  ];

  function assembly(id: string, itemIds: string[]): IFabItem {
    return { fabItemType: 'assembly', id, name: id, itemIds };
  }

  it('re-keys itemIds in the nested modelItems tree', () => {
    const state: AssemblyState = {
      ...initialAssemblyState,
      modelItems: [
        {
          fabItemType: 'model',
          id: 'root',
          name: 'root',
          children: [assembly('a1', ['m1.trb-379', 'm1.trb-keep'])],
        },
      ],
    };

    const result = assemblyReducer(state, AssemblyActions.remapElementIds({ aliases }));

    expect(result.modelItems[0].children?.[0].itemIds).toEqual(['m1.trb-gA', 'm1.trb-keep']);
  });

  it('re-keys assemblyMap and workPackageMap values, including nested loose children', () => {
    const state: AssemblyState = {
      ...initialAssemblyState,
      assemblyMap: { a1: assembly('a1', ['m1.trb-379']) },
      workPackageMap: {
        wp1: {
          fabItemType: 'wp',
          id: 'wp1',
          name: 'wp1',
          itemIds: ['m1.trb-42'],
          children: [
            {
              fabItemType: 'loose',
              id: 'loose-wp1',
              name: 'Loose Parts',
              children: [
                { fabItemType: 'lc', id: 'lc-wp1-m1.trb-379', name: 'm1.trb-379', itemIds: ['m1.trb-379'] },
              ],
            },
          ],
        },
      },
    };

    const result = assemblyReducer(state, AssemblyActions.remapElementIds({ aliases }));

    expect(result.assemblyMap['a1'].itemIds).toEqual(['m1.trb-gA']);
    expect(result.workPackageMap['wp1'].itemIds).toEqual(['m1.trb-gB']);
    expect(result.workPackageMap['wp1'].children?.[0].children?.[0].itemIds).toEqual(['m1.trb-gA']);
  });

  it('re-keys the current element selection', () => {
    const state: AssemblyState = {
      ...initialAssemblyState,
      selectedElementIds: ['m1.trb-379', 'm1.trb-untouched'],
    };

    const result = assemblyReducer(state, AssemblyActions.remapElementIds({ aliases }));

    expect(result.selectedElementIds).toEqual(['m1.trb-gA', 'm1.trb-untouched']);
  });

  it('returns the SAME state reference when no alias matches (no spurious emissions)', () => {
    const state: AssemblyState = {
      ...initialAssemblyState,
      modelItems: [assembly('a1', ['m1.trb-other'])],
      assemblyMap: { a1: assembly('a1', ['m1.trb-other']) },
      selectedElementIds: ['m1.trb-other'],
    };

    const result = assemblyReducer(state, AssemblyActions.remapElementIds({ aliases }));

    expect(result).toBe(state);
  });

  it('leaves unrelated items reference-equal when only a sibling matches', () => {
    const untouched = assembly('a2', ['m1.trb-other']);
    const state: AssemblyState = {
      ...initialAssemblyState,
      modelItems: [assembly('a1', ['m1.trb-379']), untouched],
    };

    const result = assemblyReducer(state, AssemblyActions.remapElementIds({ aliases }));

    expect(result.modelItems[0].itemIds).toEqual(['m1.trb-gA']);
    expect(result.modelItems[1]).toBe(untouched);
  });

  it('is a no-op for an empty alias list', () => {
    const state: AssemblyState = {
      ...initialAssemblyState,
      selectedElementIds: ['m1.trb-379'],
    };

    const result = assemblyReducer(state, AssemblyActions.remapElementIds({ aliases: [] }));

    expect(result).toBe(state);
  });
});
