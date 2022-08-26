import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return loadProjectDistributors action', () => {
    expect(fromProjects.loadProjectDistributors([]).type).toBe('[Procurement Projects] Load Distributors');
  });

  it('should return deleteProjectDistributor action', () => {
    expect(fromProjects.deleteProjectDistributor('relationshipId').type).toBe('[Procurement Projects] Delete Distributor');
  });
});
