import { FilterGroup } from '@hcworkspace/fabui/work-packages/models';
import {
  buildWorkPackageFilterGroup,
  buildWorkPackageFilterStateFromGroup,
  matchesParsedWorkPackageDateRange,
  prepareWorkPackageDateRange,
} from './work-packages-filter-panel.adapter';

describe('work-packages-filter-panel.adapter', () => {
  it('should build filter state from grouped conditions when values repeat and dates are nested', () => {
    const group: FilterGroup = {
      group: 'AND',
      conditions: [
        {
          group: 'OR',
          conditions: [
            { field: 'status', operator: 'eq', values: ['ready'] },
            { field: 'status', operator: 'eq', values: ['ready'] },
          ],
        },
        { field: 'workshop.id', operator: 'eq', values: ['ws-1'] },
        { field: 'project.id', operator: 'eq', values: ['project-1'] },
        { field: 'dueDate', operator: 'gte', values: ['2026-06-01'] },
        { field: 'dueDate', operator: 'lte', values: ['2026-06-30'] },
        { field: 'fabricationStartDate', operator: 'gte', values: ['2026-07-01'] },
      ],
    };

    const state = buildWorkPackageFilterStateFromGroup(group);

    expect(state.selectedValues).toEqual({
      status: ['ready'],
      workshopId: ['ws-1'],
      projectId: ['project-1'],
    });
    expect(state.dateSections).toEqual({
      dueDate: { dateFrom: '2026-06-01', dateTo: '2026-06-30' },
      vdcDueDate: { dateFrom: null, dateTo: null },
      fabricationStartDate: { dateFrom: '2026-07-01', dateTo: null },
    });
  });

  it('should build grouped filter conditions when multiple selections exist and a section is excluded', () => {
    const group = buildWorkPackageFilterGroup(
      {
        status: ['ready', 'draft'],
        workshopId: ['ws-1'],
        tags: ['urgent'],
        projectId: ['project-1'],
      },
      {
        dueDate: { dateFrom: '2026-06-01', dateTo: '2026-06-30' },
        vdcDueDate: { dateFrom: null, dateTo: null },
        fabricationStartDate: { dateFrom: null, dateTo: null },
      },
      'projectId'
    );

    expect(group).toEqual({
      group: 'AND',
      conditions: [
        {
          group: 'OR',
          conditions: [
            { field: 'status', operator: 'eq', values: ['ready'] },
            { field: 'status', operator: 'eq', values: ['draft'] },
          ],
        },
        { field: 'workshop.id', operator: 'eq', values: ['ws-1'] },
        { field: 'tags', operator: 'eq', values: ['urgent'] },
        { field: 'dueDate', operator: 'gte', values: ['2026-06-01'] },
        { field: 'dueDate', operator: 'lte', values: ['2026-06-30'] },
      ],
    });
  });

  it('should prepare and match date ranges when bounds are partial or invalid', () => {
    const unbounded = prepareWorkPackageDateRange({ dateFrom: ' ', dateTo: '' });
    const toOnly = prepareWorkPackageDateRange({ dateFrom: null, dateTo: '2026-06-30' });

    expect(unbounded).toEqual({ hasBounds: false });
    expect(toOnly.hasBounds).toBe(true);
    expect(matchesParsedWorkPackageDateRange('2026-06-29', toOnly)).toBe(true);
    expect(matchesParsedWorkPackageDateRange('2026-07-01', toOnly)).toBe(false);
  });
});
