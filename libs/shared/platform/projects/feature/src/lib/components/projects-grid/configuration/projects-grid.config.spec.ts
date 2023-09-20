import { TestBed } from '@angular/core/testing';
import { ProjectsGridColumnDefinition } from './projects-grid-column-definition';

import { ProjectsGridConfig } from './projects-grid.config';
import { StateService } from '../../../application-services/state.service';
import { ReplaySubject } from 'rxjs';

describe('ProjectsGridConfig', () => {
  const projectsGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
    startDate: {
      dataField: 'startDate',
    },
    createdOn: {
      dataField: 'createdOn',
    },
    endDate: {
      dataField: 'endDate',
    },
    lastVisited: {
      dataField: 'lastVisited',
    },
    modificationDate: {
      dataField: 'modificationDate',
    },
    modifiedBy: {
      dataField: 'modifiedBy',
    },
    projectOwnership: {
      dataField: 'projectOwnership',
    },
  };

  let userIdSubject: ReplaySubject<string> = new ReplaySubject(1);

  const stateServiceStub = {
    userId$: userIdSubject.asObservable(),
  } as StateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsGridColumnDefinition,
        { provide: ProjectsGridColumnDefinition, useValue: projectsGridColumnDefinitionMock },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ProjectsGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the columns to the projects grid', () => {
    const dataFields = ['name', 'startDate', 'endDate', 'createdOn', 'modificationDate', 'modifiedBy', 'projectOwnership'];
    const config = TestBed.inject(ProjectsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ProjectsGridConfig);

    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const config = TestBed.inject(ProjectsGridConfig);

      const gridOptions = config.getGridOptions();

      expect(gridOptions).toEqual(config.options);
    });

    it('should provide a storage key for saving grid state that is unique to the user and projects grid', () => {
      const config = TestBed.inject(ProjectsGridConfig);
      userIdSubject.next('user-id-1');
      expect(config.options.stateStoring.storageKey).toEqual('projects-grid-user-state-user-id-1');
    });
  });
});
