/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDataComponent } from './project-data-component';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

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
    expect(component.visible).toBeFalsy();
    expect(component.showCloseButton).toBeTruthy();
    expect(component.warningMessage).toBe('This is a warning message');
    expect(component.shouldShowAlert).toBeTruthy();
    // Add more expectations for other default values
  });

  it('should call facade.showWindow() on ngOnInit', () => {
    jest.spyOn(mockFacade, 'showWindow');
    component.ngOnInit();
    expect(mockFacade.showWindow).toHaveBeenCalled();
  });

  it('should handle onAddRowClick', () => {
    // Add your test logic for onAddRowClick here
  });
});
