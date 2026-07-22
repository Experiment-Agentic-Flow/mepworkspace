import { ECUI_PROJECTS_FEATURE_KEY } from './projects.reducer';
import { Entity } from './entity.interface';
import { ProjectsState } from './projects-state.interface';
import { projectsQuery } from './projects.selectors';
import { ConnectFolderItem } from '../models/dto/connect-folder-item';
import { ProjectDetails } from '../models/dto/project-details';
import { FolderItems } from '../models/dto/folder-items';
import { ProjectTypeDto } from '../models/dto/project-type';

describe('projectsQuery', () => {
  const ERROR_MSG = 'No Error Available';
  const getProjectsId = (it) => it['id'];

  let storeState;

  beforeEach(() => {
    const createProjects = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`,
    });
    storeState = {
      [ECUI_PROJECTS_FEATURE_KEY]: {
        list: [createProjects('PRODUCT-AAA'), createProjects('PRODUCT-BBB'), createProjects('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true,
        projectUpdated: createProjects('PRODUCT-AAA'),
        projectUpdateError: 'error',
        getRenamedFolder: { id: '1', name: 'name@' } as ConnectFolderItem,
        getCreatedFolder: { id: '2', name: 'name2' } as ConnectFolderItem,
        renameFolderError: { id: '1', message: 'error', type: 'type' },
        createProjectError: { message: 'error' },
        projectDetails: { project: createProjects('PRODUCT-DDD') } as ProjectDetails,
        folderItems: { project: createProjects('PRODUCT-DDD') } as FolderItems,
        createdProject: createProjects('PRODUCT-DDD'),
        projectType: [{ id: '1', name: 'type1' } as ProjectTypeDto],
        projectDetailsError: { message: 'error' },
        connectLicenses: [],
      },
    };
  });

  describe('getAllProjects', () => {
    it('should return the list of Projects', () => {
      const results = projectsQuery.getAllProjects(storeState);
      const selId = getProjectsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  describe('getSelectedProject', () => {
    it('should return the selected Entity', () => {
      const result = projectsQuery.getSelectedProject(storeState);
      const selId = getProjectsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  describe('getLoaded', () => {
    it("should return the current 'loaded' status", () => {
      const result = projectsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getError', () => {
    it("should return the current 'error' storeState", () => {
      const result = projectsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getProjectUpdated', () => {
    it('should return the updated Project', () => {
      const results = projectsQuery.getProjectUpdated(storeState);
      const selId = results.id;

      expect(results).toBeDefined();
      expect(selId).toBe('PRODUCT-AAA');
    });
  });

  describe('getProjectUpdateError', () => {
    it('should return the list of Projects', () => {
      const results = projectsQuery.getProjectUpdateError(storeState);
      const selId = results;

      expect(results).toBeDefined();
      expect(selId).toBe('error');
    });
  });

  describe('getCreatedProject', () => {
    it('should return the list of Projects', () => {
      const results = projectsQuery.getCreatedProject(storeState);
      const selId = results.id;

      expect(results).toBeDefined();
      expect(selId).toBe('PRODUCT-DDD');
    });
  });

  describe('getProjectDetails', () => {
    it('should return the list of Projects', () => {
      const results = projectsQuery.getProjectDetails(storeState);
      const selId = results.project.id;

      expect(results).toBeDefined();
      expect(selId).toBe('PRODUCT-DDD');
    });
  });

  describe('getAllProjectTypes', () => {
    it('should return the list of Projects', () => {
      const results = projectsQuery.getAllProjectTypes(storeState);
      const selId = results[0].id;

      expect(results.length).toBe(1);
      expect(selId).toBe('1');
    });
  });

  describe('getCreateProjectError', () => {
    it('should return the error message', () => {
      const results = projectsQuery.getCreateProjectError(storeState);

      expect(results.message).toBe('error');
    });
  });

  describe('getProjectDetailsError', () => {
    it('should return the error message', () => {
      const results = projectsQuery.getProjectDetailsError(storeState);

      expect(results.message).toBe('error');
    });
  });

  describe('getConnectLicenses', () => {
    it('should return the list of licenses', () => {
      // COVERAGE_ONLY
      const results = projectsQuery.getConnectLicenses(storeState);
      expect(results).toBeDefined();
    });
  });
});
