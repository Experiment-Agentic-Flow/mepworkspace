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

  it('should return loadErpRegistrations action', () => {
    expect(fromProjects.loadErpRegistrations('distributorId','queryType').type).toBe('[Distributor Integration] Load Erp Registrations');
  });

  it('should return loadErpRegistrationsSuccess action', () => {
    expect(fromProjects.loadErpRegistrationsSuccess().type).toBe('[Distributor Integration] Load Erp Registrations Success');
  });

  it('should return loadErpRegistrationsFailure action', () => {
    expect(fromProjects.loadErpRegistrationsFailure({ errorMessage: 'failure' }).type).toBe('[Distributor Integration] Load Erp Registrations Failure');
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

  it('should return loadErpProjects action', () => {
    expect(fromProjects.loadErpProjects({ pageNumber: 1, pageSize: 1 }).type).toBe('[Contrator Integration] Load Erp Projects');
  });

  it('should return loadErpProjectsSuccess action', () => {
    expect(fromProjects.loadErpProjectsSuccess({ erpProjects: undefined }).type).toBe('[Contrator Integration] Load Erp Projects Success');
  });

  it('should return loadErpProjectsFailure action', () => {
    expect(fromProjects.loadErpProjectsFailure({ errorMessage: 'failure' }).type).toBe('[Contrator Integration] Load Erp Projects Failure');
  });

  it('should return createBomDefinitions action', () => {
    expect(fromProjects.createBomDefinition({createdByName: '', sourceId: '', applicationName: '', projectId: '', description: '', name: ''},
     new File([], '')).type).toBe('[Procurement Projects] Create Bom Definition');
  });

  it('should return createBomDefinitions action', () => {
    expect(fromProjects.createBomDefinition({createdByName: '', sourceId: '', applicationName: '', projectId: '', description: '', name: ''},
     new File([], '')).type).toBe('[Procurement Projects] Create Bom Definition');
  });

  it('should return createBomDefinitionsSuccess action', () => {
    expect(fromProjects.createBomDefinitionSuccess({bomDefinitionId: ''}).type).toBe('[Procurement Projects] Create Bom Definition Success');
  });

  it('should return createBomDefinitionsFailed action', () => {
    expect(fromProjects.createBomDefinitionFailed({errorMessage: ''}).type).toBe('[Procurement Projects] Create Bom Definition Failed');
  });
});
