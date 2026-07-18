import {
  ProjectsLoaded,
  ProjectTypesLoaded,
  ProjectCreated,
  ProjectUpdated,
  ProjectUpdateError,
  ClearProject,
  GotProjectDetails,
  CreateProjectError,
  GetProjectDetailsError,
  ConnectLicensesLoaded,
} from './projects.actions';
import { initialProjectsState, projectsReducer } from './projects.reducer';
import { ProjectsState } from './projects-state.interface';
import { Entity } from './entity.interface';
import { ProjectTypeDto } from '../models/dto/project-type';
import { ConnectFolderItem } from '../models/dto/connect-folder-item';
import { ProjectItemTypes } from '../models/dto/project-item-types';
import { ProjectDetails } from '../models/dto/project-details';
import { ProjectDto } from '../models/dto/project';
import { FolderItems } from '../models/dto/folder-items';

describe('projectsReducer', () => {
  const getProjectsId = (it) => it['id'];
  let createProjects;
  let createProjectTypes;
  let createFolders;
  let getPojectDetails;

  beforeEach(() => {
    createProjects = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`,
    });

    createProjectTypes = (id: string, name = ''): ProjectTypeDto => ({
      id,
      name: name || `name-${id}`,
      isDeleted: undefined,
    });

    createFolders = (
      id: string,
      name = '',
      description: 'desc@',
      itemType: ProjectItemTypes.Folder
    ): ConnectFolderItem => ({
      id,
      name: name || `name-${id}`,
      description: 'desc@',
      itemType: itemType,
      modifiedBy: undefined,
      modifiedOn: undefined,
      modifiedById: undefined,
      createdBy: undefined,
      createdOn: undefined,
    });

    getPojectDetails = (items: ConnectFolderItem): ProjectDetails => ({
      project: { id: '1', name: 'project@' } as ProjectDto,
      userRole: undefined,
      items: createFolders('2', '', '', 6),
    });
  });

  describe('general', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = projectsReducer(undefined, action);

      expect(result).toBe(initialProjectsState);
    });

    it('should return set the list of known Projects', () => {
      const projectss = [createProjects('1', 'PRODUCT-AAA'), createProjects('2', 'PRODUCT-zzz')];
      const loadAction = new ProjectsLoaded(projectss);
      const loadResult: ProjectsState = projectsReducer(initialProjectsState, loadAction);
      const selId: string = getProjectsId(loadResult.list[1]);

      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(2);
      expect(selId).toBe('2');

      // Connect licenses
      const clAction = new ConnectLicensesLoaded([]);
      const clResult: ProjectsState = projectsReducer(initialProjectsState, clAction);

      expect(clResult.connectLicenses).toBeDefined();

      //create
      const createAction = new ProjectCreated(createProjects('3', 'test 2'));
      const createResult: ProjectsState = projectsReducer(loadResult, createAction);

      expect(createResult.createdProject.id).toBe('3');

      //update
      const updateProject = projectss[0];
      updateProject.name = 'test@';
      const updateAction = new ProjectUpdated(updateProject);
      const updateResult: ProjectsState = projectsReducer(createResult, updateAction);

      expect(updateResult.list[0].name).toBe('test@');

      //update error
      const updateErrorAction = new ProjectUpdateError({ error: 'error' });
      const updateErrorResult: ProjectsState = projectsReducer(updateResult, updateErrorAction);

      expect(updateErrorResult.projectUpdateError).toBeDefined();

      //clear state
      const clearStateAction = new ClearProject();
      const clearStateResult: ProjectsState = projectsReducer(updateErrorResult, clearStateAction);

      expect(clearStateResult.loaded).toBe(false);
      expect(clearStateResult.list.length).toBe(0);

      //get project details
      const pojectDetails = getPojectDetails(createFolders('2', 'name@', 'desc3', 6));
      const action = new GotProjectDetails(pojectDetails);
      const result: ProjectsState = projectsReducer(initialProjectsState, action);

      expect(result.projectDetails).toBeDefined();

      //get project details error
      const cetProjectDetailsErrorAction = new GetProjectDetailsError({ message: 'error' });
      const cetProjectDetailsErrorResult: ProjectsState = projectsReducer(
        initialProjectsState,
        cetProjectDetailsErrorAction
      );

      expect(cetProjectDetailsErrorResult.projectDetailsError.message).toBe('error');

      //create project error
      const createProjectErrorAction = new CreateProjectError({ message: 'error' });
      const createProjectErrorResult: ProjectsState = projectsReducer(initialProjectsState, createProjectErrorAction);

      expect(createProjectErrorResult.createProjectError.message).toBe('error');
    });
  });

  describe('ProjectTypesLoaded', () => {
    it('should return set the list of known Project Types', () => {
      const projectTypes = [createProjectTypes('1', 'PRODUCT-AAA'), createProjectTypes('2', 'PRODUCT-zzz')];
      const action = new ProjectTypesLoaded(projectTypes);
      const result: ProjectsState = projectsReducer(initialProjectsState, action);
      const selId: string = result.projectType[1].id;

      expect(result.loaded).toBe(true);
      expect(result.projectType.length).toBe(2);
      expect(selId).toBe('2');
    });
  });
});
