import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';

import { BusyDirective } from '@hcworkspace/utils-common';
import { ProjectsComponent } from './projects.component';
import { MockComponent } from 'ng-mocks';
import { CreateProjectComponent } from '../../components/create-project/create-project.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

  const projectsGridConfigStub = {
    getGridOptions() {
        return {
        editing: {
          mode:"",
          refreshMode:""
        },
        scrolling: {
          showScrollbar:"",
          rowRenderingMode: "",
          mode: ""
        },
        paging:{
          pageSize: 0
        },
        toolbarOptions:{
          visible: false,
          items:[]
        },
        remoteOperations: false,
        wordWrapEnabled: false,
        hoverStateEnabled: false

      } 
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [ ProjectsComponent, MockComponent(CreateProjectComponent), MockComponent(BusyDirective), MockComponent(MEPGridComponent) ],
      providers: [
        { provide: ProjectsGridConfig, useFactory: () => projectsGridConfigStub },
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the Grid Options', () => {

      expect(component.gridOptions).toEqual(jasmine.objectContaining({
        editing:{
          mode: 'cell',
          refreshMode: 'repaint'
        },
        scrolling:{
          showScrollbar: 'onHover',
          rowRenderingMode: "",
          mode: ""
        },
        remoteOperations: true,
        paging: {
          pageSize: 100
        },
        wordWrapEnabled: true,
        hoverStateEnabled: true,
        
      }));
    });
 
    it('should configure the ToolBar on the Grid', () => {

      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(jasmine.objectContaining({
        template: 'deleteAction',         
        location: 'after'     
      }));
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(jasmine.objectContaining({
        template: 'editAction',    
        location: 'after'
      }));
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(jasmine.objectContaining({
        template: 'dropDownButtonAction',
        location: 'after',
        text: "Create",
      }));
      expect(component.gridOptions.toolbarOptions.items[2].items[0]).toEqual(jasmine.objectContaining(
          {
            id: "projectMenuItem",
            text: "Project",  
          }
      ));
      expect(component.gridOptions.toolbarOptions.items[2].items[1]).toEqual(jasmine.objectContaining(
        {
          id: "estimateMenuItem",
          text: "Estimate",
        }));
    });

    it('should set the datasource to the test data', () => {     
      expect(component.gridOptions.dataSource[0].name).toEqual("Westminster Building");
      expect(component.gridOptions.dataSource[1].name).toEqual("Project 1");
      expect(component.gridOptions.dataSource[2].name).toEqual("Project 2");
      expect(component.gridOptions.dataSource[3].name).toEqual("Project 3");
      expect(component.gridOptions.dataSource[4].name).toEqual("Project 4");
    });
  });

  describe('DropDownButton Toolbar Item', () => {
    it('Project item should set isCreateProjectPopupVisible to true', () => {   
      component.isCreateProjectPopUpVisible = false;
      component.gridOptions.toolbarOptions.items[2].items[0].itemClicked('test');
      expect(component.isCreateProjectPopUpVisible).toEqual(true);
    });

    it('Estimate item should throw not implemented error', () => {     
      expect(component.gridOptions.toolbarOptions.items[2].items[1].itemClicked).toThrowError("Method not implemented.")
    });
  });

  it('onCloseCreateProjectPopup sets isCreateProjectPopupVisible to false', () => {
    component.isCreateProjectPopUpVisible = true;
    component.onCloseCreateProjectPopup();
    expect(component.isCreateProjectPopUpVisible).toEqual(false);
  });
});
