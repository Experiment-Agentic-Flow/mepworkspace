/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { StateService } from '../../../../../src/app/services/state.service';
import { UserService } from '../../../../../src/app/services/user.service';
import { MockFactory } from '../../../../../src/testing/mock-factory';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { MockUserService } from '../../../../../src/testing/mocks/mock-user.service';
import { ProfileComponent } from './profile.component';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let compiled;

  const mockUser = MockFactory.getMockUserManufacturer();
  const mockStateService = new MockStateService();

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [ProfileComponent],
      providers: [
        { provide: UserService, useClass: MockUserService },
        { provide: StateService, useValue: mockStateService },
      ],
      imports: [FormsModule, ReactiveFormsModule],
    });

    await TestBed.compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    compiled = fixture.debugElement.nativeElement;
    fixture.detectChanges();

    mockStateService.setCurrentUser({ ...mockUser });
    component.ngOnInit();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the user on init', async () => {
    expect(component.user).toEqual(mockUser);
  });

  it('should set the jobTitle FormControl on init', async () => {
    expect(component.form.value.jobTitle).toEqual(mockUser.jobTitle);
  });

  it('should set the phoneNumber FormControl on init', async () => {
    expect(component.form.value.phoneNumber).toEqual(mockUser.phoneNumber);
  });

  it('should emit a closeEvent when calling close', () => {
    spyOn(component.closeEvent, 'emit');
    const closeButton = compiled.querySelector('.close');
    closeButton.click();
    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should call userService.putUserViewModel when calling save', () => {
    spyOn(component.userService, 'updateUserInformation').and.returnValue(of());
    component.save();
    expect(component.userService.updateUserInformation).toHaveBeenCalled();
  });

  it('should update user.jobTitle to match the FormControl when calling save', () => {
    const value = 'mockJobTitle';
    component.form.patchValue({ jobTitle: value });
    component.save();
    expect(component.user.jobTitle).toEqual(value);
  });

  it('should update user.phoneNumber to match the FormControl when calling save', () => {
    const value = 'mockPhoneNumber';
    component.form.patchValue({ phoneNumber: value });
    component.save();
    expect(component.user.phoneNumber).toEqual(value);
  });

  it('should call stateService.isDirty when calling isDirty', () => {
    const spy = spyOn(component.stateService, 'isDirty');
    component.isDirty();
    expect(spy).toHaveBeenCalled();
  });
});
