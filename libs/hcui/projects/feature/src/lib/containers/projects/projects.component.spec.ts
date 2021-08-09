import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProjectsGridConfig } from './configuration/projects-grid.config';

import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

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
      declarations: [ ProjectsComponent ],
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
            id: "project",
            text: "Project",  
          }
      ));
      expect(component.gridOptions.toolbarOptions.items[2].items[1]).toEqual(jasmine.objectContaining(
        {
          id: "estimate",
          text: "Estimate",
        }));
    });

    it('should configure test data', () => {
      const testDataSpy = spyOn(component, 'loadTestData');

      fixture.detectChanges();

      expect(testDataSpy).toHaveBeenCalled()
    });
  });
});
