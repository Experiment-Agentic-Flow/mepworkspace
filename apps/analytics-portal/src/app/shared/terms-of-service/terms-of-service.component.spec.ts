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
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { CustomScrollDirective } from '../../../../src/app/directives/custom-scroll.directive';
import { UserViewModel } from '../../../../src/app/models/user-view-model';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { StateService } from '../../../../src/app/services/state.service';
import { UserService } from '../../../../src/app/services/user.service';
import { TermsOfServiceComponent } from './terms-of-service.component';

import { MockUserService } from '../../../../src/testing/mocks/mock-user.service';

describe('TermsOfServiceComponent', () => {
  let component: TermsOfServiceComponent;
  let fixture: ComponentFixture<TermsOfServiceComponent>;

  const mockStateService = {
    currentUser: new UserViewModel(),
    setCurrentUser: (user: UserViewModel) => { }
  };

  const mockRouter = {
    navigateByUrl: () => { }
  };

  const mockIdentityService = {
    logout: () => { }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TermsOfServiceComponent,
        CustomScrollDirective
      ],
      providers: [
        { provide: UserService, useClass: MockUserService},
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();

    TestBed.overrideProvider(StateService, { useValue: mockStateService });
    TestBed.overrideProvider(Router, { useValue: mockRouter });
    TestBed.overrideProvider(IdentityService, { useValue: mockIdentityService });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call userService.putUpdateTerms when calling accept()', async () => {
    const spy = jest.spyOn(component.userService, 'postUpdateTerms').mockReturnValue(of(''));
    component.accept();
    expect(spy).toHaveBeenCalled();
  });

  it('should call userService.putUserViewModel when calling decline() tosAccepted is true', async () => {
    const spy = jest.spyOn(component.userService, 'postUpdateTerms').mockReturnValue(of(''));
    component.decline();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit a close event when calling close', () => {
    jest.spyOn(component.closeEvent, 'emit').mockImplementation(() => {});
    component.close();
    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should emit a agreeEvent when calling accept', () => {
    jest.spyOn(component.agreeEvent, 'emit').mockImplementation(() => {});
    component.accept();
    expect(component.agreeEvent.emit).toHaveBeenCalled();
  });

  it('should call identityService.logout when calling decline', () => {
    jest.spyOn(component.identityService, 'logout').mockImplementation(() => {});
    component.decline();
    expect(component.identityService.logout).toHaveBeenCalled();
  });
});
