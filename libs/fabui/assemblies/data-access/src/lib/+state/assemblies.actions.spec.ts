import { describe, expect, it } from '@jest/globals';
import * as AssembliesActions from './assemblies.actions';

describe('AssembliesActions', () => {
  it('should create loadAssemblies action', () => {
    const request = { pagination: { pageIndex: 0, pageSize: 10 } };
    const action = AssembliesActions.loadAssemblies({ request });
    expect(action.type).toBe('[FabAssemblies] Load Assemblies');
    expect(action.request).toEqual(request);
  });

  it('should create loadAssembliesSuccess action', () => {
    const action = AssembliesActions.loadAssembliesSuccess({
      assemblies: [],
      pagination: { pageIndex: 0, pageSize: 10, totalItems: 0 },
    });
    expect(action.type).toBe('[FabAssemblies] Load Assemblies Success');
  });

  it('should create loadAssembliesFailure action', () => {
    const action = AssembliesActions.loadAssembliesFailure({ error: 'Server error' });
    expect(action.type).toBe('[FabAssemblies] Load Assemblies Failure');
    expect(action.error).toBe('Server error');
  });

  it('should create getAssembly action', () => {
    const action = AssembliesActions.getAssembly({ id: 'asm-1' });
    expect(action.type).toBe('[FabAssemblies] Get Assembly');
    expect(action.id).toBe('asm-1');
  });

  it('should create createAssembly action', () => {
    const request = { projectId: 'p1', prefix: 'A', parts: [], color: '#red' };
    const action = AssembliesActions.createAssembly({ request });
    expect(action.type).toBe('[FabAssemblies] Create Assembly');
    expect(action.request).toEqual(request);
  });

  it('should create deleteAssembly action', () => {
    const action = AssembliesActions.deleteAssembly({ id: 'asm-1' });
    expect(action.type).toBe('[FabAssemblies] Delete Assembly');
    expect(action.id).toBe('asm-1');
  });

  it('should create enterEditMode action with assemblyId', () => {
    const action = AssembliesActions.enterEditMode({ assemblyId: 'asm-5' });
    expect(action.type).toBe('[FabAssemblies] Enter Edit Mode');
    expect(action.assemblyId).toBe('asm-5');
  });

  it('should create setSelectedParts action', () => {
    const action = AssembliesActions.setSelectedParts({ partIds: ['p1', 'p2'] });
    expect(action.type).toBe('[FabAssemblies] Set Selected Parts');
    expect(action.partIds).toEqual(['p1', 'p2']);
  });

  it('should create resetAssemblyMutationState action', () => {
    const action = AssembliesActions.resetAssemblyMutationState();
    expect(action.type).toBe('[FabAssemblies] Reset Mutation State');
  });
});
