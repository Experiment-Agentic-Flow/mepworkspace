import { JobContentsSource } from '@hcworkspace/sxui/procurement-projects/model';
import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return loadBoms action', () => {
    expect(fromProjects.loadBoms.type).toBe('[Procurement Projects] Load Boms');
  });

  it('should return loadBomsSuccess action', () => {
    expect(fromProjects.loadBomsSuccess.type).toBe('[Procurement Projects] Load Boms Success');
  });

  it('should return loadBomsFailure action', () => {
    expect(fromProjects.loadBomsFailure.type).toBe('[Procurement Projects] Load Boms Failure');
  });

  it('should return loadErpRegistrations action', () => {
    expect(fromProjects.loadErpRegistrations('distributorId', 'queryType').type).toBe(
      '[Distributor Integration] Load Erp Registrations'
    );
  });

  it('should return loadErpRegistrationsSuccess action', () => {
    expect(fromProjects.loadErpRegistrationsSuccess().type).toBe(
      '[Distributor Integration] Load Erp Registrations Success'
    );
  });

  it('should return loadErpRegistrationsFailure action', () => {
    expect(fromProjects.loadErpRegistrationsFailure({ errorMessage: 'failure' }).type).toBe(
      '[Distributor Integration] Load Erp Registrations Failure'
    );
  });

  it('should return loadBom action', () => {
    expect(fromProjects.loadBom({ bomId: 'bomId' }).type).toBe('[Procurement Projects] Load Bom');
  });

  it('should return loadBomSuccess action', () => {
    expect(fromProjects.loadBomSuccess({ bom: undefined }).type).toBe('[Procurement Projects] Load Bom Success');
  });

  it('should return loadBomFailure action', () => {
    expect(fromProjects.loadBomFailure({ errorMessage: 'failure' }).type).toBe(
      '[Procurement Projects] Load Bom Failure'
    );
  });

  it('should return loadErpProjects action', () => {
    expect(fromProjects.loadErpProjects({ pageNumber: 1, pageSize: 1 }).type).toBe(
      '[Contrator Integration] Load Erp Projects'
    );
  });

  it('should return loadErpProjectsSuccess action', () => {
    expect(fromProjects.loadErpProjectsSuccess({ erpProjects: undefined }).type).toBe(
      '[Contrator Integration] Load Erp Projects Success'
    );
  });

  it('should return loadErpProjectsFailure action', () => {
    expect(fromProjects.loadErpProjectsFailure({ errorMessage: 'failure' }).type).toBe(
      '[Contrator Integration] Load Erp Projects Failure'
    );
  });

  it('should return createBomDefinitions action', () => {
    expect(fromProjects.createBomDefinition.type).toBe('[Procurement Projects] Create Bom Definition');
  });

  it('should return createBomDefinitions action', () => {
    expect(
      fromProjects.createBomDefinition(
        {
          createdByName: '',
          sourceId: '',
          applicationName: '',
          projectId: '',
          description: '',
          name: '',
          costCode: '',
        },
        new File([], ''),
        JobContentsSource.Estimation
      ).type
    ).toBe('[Procurement Projects] Create Bom Definition');
  });

  it('should return createBomDefinitionsSuccess action', () => {
    expect(fromProjects.createBomDefinitionSuccess({ bomDefinitionId: '' }).type).toBe(
      '[Procurement Projects] Create Bom Definition Success'
    );
  });

  it('should return createBomDefinitionsFailed action', () => {
    expect(fromProjects.createBomDefinitionFailed({ errorMessage: '' }).type).toBe(
      '[Procurement Projects] Create Bom Definition Failed'
    );
  });

  it('should return loadBomLines action', () => {
    expect(fromProjects.loadBomLines.type).toBe('[Procurement Projects] Load Bom Lines');
  });

  it('should return loadBomLinesSuccess action', () => {
    expect(fromProjects.loadBomLinesSuccess.type).toBe('[Procurement Projects] Load Bom Lines Success');
  });

  it('should return loadBomLinesFailure action', () => {
    expect(fromProjects.loadBomLinesFailure.type).toBe('[Procurement Projects] Load Bom Lines Failure');
  });

  it('should return loadBomLinesBatch action', () => {
    expect(fromProjects.loadBomLinesBatch.type).toBe('[Procurement Projects] Load Bom Lines Batch');
  });

  it('should return loadBomLinesBatchSuccess action', () => {
    expect(fromProjects.loadBomLinesBatchSuccess.type).toBe('[Procurement Projects] Load Bom Lines Batch Success');
  });

  it('should return loadBomLinesBatchFailure action', () => {
    expect(fromProjects.loadBomLinesBatchFailure.type).toBe('[Procurement Projects] Load Bom Lines Batch Failure');
  });

  it('should return updateBomLine action', () => {
    expect(fromProjects.updateBomLine.type).toBe('[Procurement Projects] Update Bom Line');
  });

  it('should return updateBomLineSuccess action', () => {
    expect(fromProjects.updateBomLineSuccess.type).toBe('[Procurement Projects] Update Bom Line Success');
  });

  it('should return updateBomLineFailure action', () => {
    expect(fromProjects.updateBomLineFailure.type).toBe('[Procurement Projects] Update Bom Line Failure');
  });

  it('should return addNewBomLines action', () => {
    expect(fromProjects.addNewBomLines.type).toBe('[Procurement Projects] Add New Bom Lines');
  });

  it('should return addNewBomLinesSuccess action', () => {
    expect(fromProjects.addNewBomLinesSuccess.type).toBe('[Procurement Projects] Add New Bom Lines Success');
  });

  it('should return addNewBomLinesFailure action', () => {
    expect(fromProjects.addNewBomLinesFailure.type).toBe('[Procurement Projects] Add New Bom Lines Failure');
  });

  it('should return deleteBomLines action', () => {
    expect(fromProjects.deleteBomLines.type).toBe('[Procurement Projects] Delete Bom Lines');
  });

  it('should return deleteBomLinesSuccess action', () => {
    expect(fromProjects.deleteBomLinesSuccess.type).toBe('[Procurement Projects] Delete Bom Lines Success');
  });

  it('should return deleteBomLinesFailure action', () => {
    expect(fromProjects.deleteBomLinesFailure.type).toBe('[Procurement Projects] Delete Bom Lines Failure');
  });

  it('should return addNewBom action', () => {
    expect(fromProjects.addNewBom.type).toBe('[Procurement Projects] Add New Bom');
  });

  it('should return addNewBomFailed action', () => {
    expect(fromProjects.addNewBomFailed.type).toBe('[Procurement Projects] Add New Bom Failed');
  });

  it('should return addNewBomSuccess action', () => {
    expect(fromProjects.addNewBomSuccess.type).toBe('[Procurement Projects] Add New Bom Success');
  });

  it('should return selectedBomLines action', () => {
    expect(fromProjects.selectedBomLines.type).toBe('[Procurement Projects] Get Selected Bom Lines');
  });

  it('should return selectedBoms action', () => {
    expect(fromProjects.selectedBoms.type).toBe('[Procurement Projects] Get Selected Boms');
  });

  it('should return deleteBom action', () => {
    expect(fromProjects.deleteBom.type).toBe('[Procurement Projects] Delete Bom');
  });

  it('should return deleteBomSuccess action', () => {
    expect(fromProjects.deleteBomSuccess.type).toBe('[Procurement Projects] Delete Bom Success');
  });

  it('should return deleteBomFailure action', () => {
    expect(fromProjects.deleteBomFailure.type).toBe('[Procurement Projects] Delete Bom Failure');
  });

  it('should return refreshBoms action', () => {
    expect(fromProjects.refreshBoms.type).toBe('[Procurement Projects] Refresh Boms');
  });

  it('should return bomImportStarted action', () => {
    expect(fromProjects.bomImportStarted.type).toBe('[Procurement Projects] Bom Import Started');
  });

  it('should return assignProject action', () => {
    expect(fromProjects.assignProject('bomId', 'projectId').type).toBe('[Projects] Assign Project');
  });

  it('should return assignProjectSuccess action', () => {
    expect(fromProjects.assignProjectSuccess().type).toBe('[Projects] Assign Project Success');
  });

  it('should return assignProjectFailure action', () => {
    expect(fromProjects.assignProjectFailure({ errorMessage: 'failed' }).type).toBe('[Projects] Assign Project Error');
  });

  it('should return refreshPrices action', () => {
    expect(fromProjects.refreshPrices.type).toBe('[Content Pricing Manager] Refresh Prices');
  });

  it('should return refreshPricesSuccess action', () => {
    expect(fromProjects.refreshPricesSuccess.type).toBe('[Content Pricing Manager] Refresh Prices Success');
  });

  it('should return refreshPricesFailure action', () => {
    expect(fromProjects.refreshPricesFailure.type).toBe('[Content Pricing Manager] Refresh Prices Failure');
  });
});
