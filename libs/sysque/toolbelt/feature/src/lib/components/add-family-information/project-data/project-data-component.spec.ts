/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDataComponent } from './project-data-component';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { ProjectDataList } from '../../../models/project-data-info';

describe('ProjectDataComponent', () => {
  let component: ProjectDataComponent;
  let fixture: ComponentFixture<ProjectDataComponent>;
  const mockFacade = {
    showWindow: jest.fn(),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectDataComponent],
      providers: [{ provide: TOOLBELT_FACADE_TOKEN, useValue: mockFacade }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default values', () => {
    expect(component.showCloseButton).toBeTruthy();
    expect(component.warningMessage).toBe('This is a warning message.');
    expect(component.shouldShowAlert).toBeTruthy();
    // Add more expectations for other default values
  });

  it('should call facade.showWindow() on ngOnInit', () => {
    jest.spyOn(mockFacade, 'showWindow');
    component.ngOnInit();
    expect(mockFacade.showWindow).toHaveBeenCalled();
  });

  it('should handle onAddRowClick', () => {
    const initialLength = component.projectDataList.length;
    component.onAddRowClick();
    expect(component.projectDataList.length).toBe(initialLength + 1);
    const newRow = component.projectDataList[initialLength];
    expect(newRow.value).toBe('');
    expect(newRow.params).toEqual(['project1', 'project2', 'project3']);
    expect(newRow.isPushed).toBe(false);
  });

  it('should return a button object with the correct properties', () => {
    const button = component.addRowButtonValues;

    expect(button.name).toBe('Add Row');
    expect(button.width).toBe('100%');
    expect(button.isBordered).toBeTruthy();
    expect(button.imageSrc).toBe('assets/img/slide_add.png');
    expect(typeof button.click).toBe('function');
  });

  it('should delete project data', () => {
    component.projectDataList = [
      { value: 'projectToDelete', params: ['project1', 'project2', 'project3'], isPushed: false },
      { value: 'project2', params: ['project1', 'project2', 'project3'], isPushed: false },
      { value: 'project3', params: ['project1', 'project2', 'project3'], isPushed: false },
    ];
    const initialLength = component.projectDataList.length;
    component.deleteProjectData(component.projectDataList[0]);
    expect(component.projectDataList.length).toBe(initialLength - 1);
  });

  it('should call modifyProjectData with the correct item', () => {
    const item: ProjectDataList = { value: 'project1', params: ['project1', 'project2', 'project3'], isPushed: false  };
    jest.spyOn(component, 'modifyProjectData');
    component.modifyProjectData(item);
    expect(component.modifyProjectData).toHaveBeenCalledWith(item);
  });

});
