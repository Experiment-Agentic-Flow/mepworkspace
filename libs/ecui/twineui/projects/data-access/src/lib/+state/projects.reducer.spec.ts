import {
  ProjectsLoaded,
  ProjectTypesLoaded,
  ProjectCreated,
  ProjectUpdated,
  ProjectUpdateError,
  ClearProject,
  GotProjectDetails,
  GotFolderItems,
  ItemDescriptionUpdated,
  CreateProjectError,
  GetProjectDetailsError,
  ConnectLicensesLoaded
} from './projects.actions';
import { ProjectsState, Entity, initialProjectsState, projectsReducer } from './projects.reducer';
import { ProjectTypeDto } from '../models/dto/project-type';
import { ConnectFolderItem } from '../models/dto/connect-folder-item';
import { ProjectItemTypes } from '../models/dto/project-item-types';
import { ProjectDetails } from '../models/dto/project-details';
import { ProjectDto } from '../models/dto/project';
import { FolderItems } from '../models/dto/folder-items';

describe('Projects Reducer', () => {
  const getProjectsId = it => it['id'];
  let createProjects;
  let createProjectTypes;
  let createFolders;
  let getPojectDetails;
  let getFolderItems;

  beforeEach(() => {
    createProjects = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });

    createProjectTypes = (id: string, name = ''): ProjectTypeDto => ({
      id,
      name: name || `name-${id}`,
      isDeleted: undefined
    });

    createFolders = (id: string, name = '', description: 'desc@', itemType: ProjectItemTypes.Folder): ConnectFolderItem => ({
      id,
      name: name || `name-${id}`,
      description: 'desc@',
      itemType: itemType,
      modifiedBy: undefined,
      modifiedOn: undefined,
      modifiedById: undefined,
      createdBy: undefined,
      createdOn: undefined
    });

    getPojectDetails = (items: ConnectFolderItem): ProjectDetails => ({
      project: {id: '1', name: 'project@'} as ProjectDto,
      userRole: undefined,
      items: createFolders('2', '', '', 6 )
    });

    getFolderItems = (items: ConnectFolderItem): FolderItems => ({
      project: {id: '1', name: 'project@'} as ProjectDto,
      parentFolders: undefined,
      items: createFolders('2', '', '', 6 ),
      connectFolder: undefined
    });
  });

  describe('valid Projects actions ', () => {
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
      const cetProjectDetailsErrorAction = new GetProjectDetailsError({message: 'error'});
      const cetProjectDetailsErrorResult: ProjectsState = projectsReducer(initialProjectsState, cetProjectDetailsErrorAction);

      expect(cetProjectDetailsErrorResult.projectDetailsError.message).toBe('error');

      //get folder items
      const folderItems = getFolderItems(createFolders('2', 'name@', 'desc3', 6));
      const folderItemAction = new GotFolderItems(folderItems);
      const folerItemResult: ProjectsState = projectsReducer(initialProjectsState, folderItemAction);

      expect(folerItemResult.folderItems).toBeDefined();

      //update item desc
      const itemDescLoaded = new ItemDescriptionUpdated(undefined);
      const itemDescResult: ProjectsState = projectsReducer(initialProjectsState, itemDescLoaded);

      expect(itemDescResult.getUpdatedItem).toBeUndefined();

      //create project error
      const createProjectErrorAction = new CreateProjectError({message: 'error'});
      const createProjectErrorResult: ProjectsState = projectsReducer(initialProjectsState, createProjectErrorAction);

      expect(createProjectErrorResult.createProjectError.message).toBe('error');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = projectsReducer(undefined, action);

      expect(result).toBe(initialProjectsState);
    });
  });

  describe('valid Project types actions ', () => {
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
