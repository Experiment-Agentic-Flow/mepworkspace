/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DeleteServiceTypeComponent } from './delete-service-type.component';
import { DeleteServiceTypeDialogConfig } from './types';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AngularDraggableDirective } from 'angular2-draggable';
import { MockComponent, MockDirective } from 'ng-mocks';
import { SysqueAlertComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';

describe('DeleteServiceTypeComponent', () => {
  let component: DeleteServiceTypeComponent;
  let fixture: ComponentFixture<DeleteServiceTypeComponent>;
  let mockConfig: DeleteServiceTypeDialogConfig;

  beforeEach(async () => {
    mockConfig = {
      apply: jest.fn(),
      close: jest.fn(),
    };

    TestBed.configureTestingModule({
      declarations: [
        DeleteServiceTypeComponent,
        MockDirective(AngularDraggableDirective),
        MockComponent(SysqueAlertComponent),
      ],
      imports: [CommonModule, FormsModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DeleteServiceTypeComponent);
    component = fixture.componentInstance;
    component.config = mockConfig;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call apply on config when applyChanges is called', () => {
    //Act
    component.applyChanges();

    //Assert
    expect(component.config.apply).toHaveBeenCalled();
  });

  it('should call close on config when discardChanges is called', () => {
    //Act
    component.discardChanges();

    //Assert
    expect(component.config.close).toHaveBeenCalled();
  });

  it('should call close on config when closeDialog is called', () => {
    //Act
    component.closeDialog();

    //Assert
    expect(component.config.close).toHaveBeenCalledTimes(1);
  });
});
