import type { Project as FabuiProject } from '@hcworkspace/fabui/projects/models';
import { buildProjectListSearchRequest, toCreateRequest, toProjectViewModel, toUpdateRequest } from './project.mapper';
import { ProjectViewModel } from '@hcworkspace/fabui-design/projects/models';

describe('project.mapper', () => {
  it('buildProjectListSearchRequest uses offset pagination and name sort', () => {
    const req = buildProjectListSearchRequest(2, 50);
    expect(req.pagination.type).toBe('offset');
    expect(req.pagination.pageIndex).toBe(1);
    expect(req.pagination.pageSize).toBe(50);
    expect(req.sort?.[0]).toEqual({ field: 'name', order: 'asc' });
  });

  it('buildProjectListSearchRequest clamps invalid page and page size values', () => {
    const req = buildProjectListSearchRequest(-2, Number.NaN);
    expect(req.pagination.pageIndex).toBe(0);
    expect(req.pagination.pageSize).toBe(100);
  });

  it('toProjectViewModel preserves nested audit + trimble from Corsa and does not populate legacy flat fields', () => {
    const api: FabuiProject = {
      id: '1',
      name: 'N',
      trimbleConnect: { projectId: 'tc-1', region: 'na' },
      createInfo: { timestamp: '2024-01-01T00:00:00.000Z', fullName: 'Alice' },
      updateInfo: { timestamp: '2024-02-01T00:00:00.000Z', fullName: 'Bob' },
    };
    const vm = toProjectViewModel(api);
    expect(vm.trimbleConnect?.projectId).toBe('tc-1');
    expect(vm.trimbleConnect?.region).toBe('na');
    expect(vm.locationRegion).toBe('na');
    expect(vm.createInfo?.timestamp).toBe('2024-01-01T00:00:00.000Z');
    expect(vm.createInfo?.fullName).toBe('Alice');
    expect(vm.updateInfo?.timestamp).toBe('2024-02-01T00:00:00.000Z');
    expect(vm.updateInfo?.fullName).toBe('Bob');
    expect((vm as Record<string, unknown>)['trimbleConnectProjectId']).toBeUndefined();
    expect((vm as Record<string, unknown>)['createdAt']).toBeUndefined();
    expect((vm as Record<string, unknown>)['lastModifiedAt']).toBeUndefined();
  });

  it('toCreateRequest builds nested trimbleConnect from vm.trimbleConnect (no flat fallback)', () => {
    const vm = {
      name: 'P',
      description: 'D',
      materialType: 'mixed',
      priority: 'high',
      projectType: 'Mechanical',
      status: 'pending',
      startDate: '2024-01-01T00:00:00.000Z',
      trimbleConnect: { projectId: 'tc-9', region: 'eu' },
    } as unknown as ProjectViewModel;
    const body = toCreateRequest(vm);
    expect(body.trimbleConnect).toEqual({ projectId: 'tc-9', region: 'eu' });
  });

  it('toCreateRequest strips design-only fields and sets required strings', () => {
    const vm = {
      name: 'P',
      description: 'D',
      materialType: 'mixed',
      priority: 'high',
      projectType: 'Mechanical',
      status: 'pending',
      startDate: '2024-01-01T00:00:00.000Z',
      completion: 50,
      teamSize: 3,
      budget: 1,
      spent: 2,
    } as ProjectViewModel;

    const body = toCreateRequest(vm);
    expect(body).not.toHaveProperty('completion');
    expect(body).not.toHaveProperty('budget');
    expect(body.name).toBe('P');
    expect(typeof body.startDate).toBe('string');
  });

  it('toCreateRequest passes on-hold status through unchanged (Corsa accepts on-hold)', () => {
    const vm = {
      name: 'P',
      description: 'D',
      materialType: 'mixed',
      priority: 'high',
      projectType: 'Mechanical',
      status: 'on-hold',
      startDate: '2024-01-01T00:00:00.000Z',
    } as ProjectViewModel;
    expect(toCreateRequest(vm).status).toBe('on-hold');
  });

  it('toCreateRequest defaults missing status to pending', () => {
    const vm = {
      name: 'P',
      description: 'D',
      materialType: 'mixed',
      priority: 'high',
      projectType: 'Mechanical',
      startDate: '2024-01-01T00:00:00.000Z',
    } as ProjectViewModel;
    expect(toCreateRequest(vm).status).toBe('pending');
  });

  it('toUpdateRequest matches create body shape', () => {
    const vm = {
      name: 'P',
      description: 'D',
      materialType: 'mixed',
      priority: 'high',
      projectType: 'Mechanical',
      status: 'pending',
      startDate: '2024-01-01T00:00:00.000Z',
    } as ProjectViewModel;
    expect(toUpdateRequest(vm)).toEqual(toCreateRequest(vm));
  });
});
