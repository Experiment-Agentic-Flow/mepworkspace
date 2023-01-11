import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return loadProjectDistributors action', () => {
    expect(fromProjects.loadProjectDistributors([]).type).toBe('[Procurement Projects] Load Distributors');
  });

  it('should return deleteProjectDistributor action', () => {
    expect(fromProjects.deleteProjectDistributor('relationshipId').type).toBe('[Procurement Projects] Delete Distributor');
  });

  it('should return loadBoms action', () => {
    expect(fromProjects.loadBoms('projectId').type).toBe('[Procurement Projects] Load Boms');
  });

  it('should return loadBomsSuccess action', () => {
    expect(fromProjects.loadBomsSuccess({ boms: [] }).type).toBe('[Procurement Projects] Load Boms Success');
  });

  it('should return loadBomsFailure action', () => {
    expect(fromProjects.loadBomsFailure({ errorMessage: 'failure' }).type).toBe('[Procurement Projects] Load Boms Failure');
  });

  it('should return loadBom action', () => {
    expect(fromProjects.loadBom({ bomId: 'bomId' }).type).toBe('[Procurement Projects] Load Bom');
  });

  it('should return loadBomSuccess action', () => {
    expect(fromProjects.loadBomSuccess({ bom: undefined }).type).toBe('[Procurement Projects] Load Bom Success');
  });

  it('should return loadBomFailure action', () => {
    expect(fromProjects.loadBomFailure({ errorMessage: 'failure' }).type).toBe('[Procurement Projects] Load Bom Failure');
  });
});
