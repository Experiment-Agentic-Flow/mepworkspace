import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ProjectsGridColumnDefinition } from './projects-grid-column-definition';

import { ProjectsGridConfig } from './projects-grid.config';

describe('ProjectsGridConfig', () => {

    const projectsGridColumnDefinitionMock = {
        name:{
            dataField: 'name',
        }, 
        startDate: {
            dataField: 'startDate',
        }, 
        createdOn: {
          dataField: 'createdOn',
      }, 
        endDate:{
            dataField: 'endDate',
        },
        lastVisited: {
          dataField: 'lastVisited',
        }, 
        modifiedOn:{
            dataField: 'modifiedOn',
        },
        modifiedBy:{
          dataField: 'modifiedBy',
      }
      };


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsGridColumnDefinition,
        { provide: ProjectsGridColumnDefinition, useValue: projectsGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ProjectsGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the columns to the projects grid', () => {
    const dataFields = [
      'name', 
      'startDate', 
      'endDate',
      'createdOn',
      'modifiedOn', 
      'modifiedBy'
    ];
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
  });
});