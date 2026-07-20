import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import {
  KeyboardEventKey,
  TextInputComponent,
  PrimaryButtonComponent,
  MoreMenuComponent,
  BsConfirmModalComponent,
} from '@hcworkspace/ecui/ui-common';
import { ProjectService } from '@hcworkspace/ecui/shared/projects/data-access';
import { ProjectMemberComponent } from './project-member.component';
import { ConnectRoles } from './connect-roles';

const TWO_MEMBERS = [
  { id: '1', email: 'someone@example.com', firstName: 'Jane', lastName: 'Doe', role: ConnectRoles.Admin },
  { id: '2', email: 'another@example.com', firstName: 'John', lastName: 'Smith', role: ConnectRoles.User },
];

describe(ProjectMemberComponent.name, () => {
  let component: ProjectMemberComponent;
  let fixture: ComponentFixture<ProjectMemberComponent>;
  let projectServiceStub: jest.Mocked<
    Pick<ProjectService, 'getMembers' | 'inviteMember' | 'removeMember' | 'changeRole'>
  >;

  beforeEach(async () => {
    projectServiceStub = {
      getMembers: jest.fn().mockReturnValue(of({ members: [] }) as any),
      inviteMember: jest.fn().mockReturnValue(of({}) as any),
      removeMember: jest.fn().mockReturnValue(of(null) as any),
      changeRole: jest.fn().mockReturnValue(of(null) as any),
    };

    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        ProjectMemberComponent,
        MockComponent(TextInputComponent),
        MockComponent(PrimaryButtonComponent),
        MockComponent(MoreMenuComponent),
        MockComponent(BsConfirmModalComponent),
      ],
      providers: [{ provide: ProjectService, useValue: projectServiceStub }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectMemberComponent);
    component = fixture.componentInstance;
  });

  const setupWithTwoMembers = () => {
    projectServiceStub.getMembers.mockReturnValue(of({ members: TWO_MEMBERS }) as any);
    component.projectId = '1';
  };

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
      expect(component.projectId).toBeUndefined();
      expect(component.members.length).toBe(0);
      expect(component.getRole(ConnectRoles.Admin)).toBeDefined();
      expect(component.getRole(ConnectRoles.User)).toBeDefined();
      expect(component.inviteDisabled).toBeTruthy();
    });
  });

  describe('loading members', () => {
    it('should load and sort members alphabetically when projectId is set', () => {
      setupWithTwoMembers();

      expect(projectServiceStub.getMembers).toHaveBeenCalledWith('1');
      expect(component.members.length).toBe(2);
      expect(component.members[0].fullname).toBe('Jane Doe');
      expect(component.members[0].email).toBe('someone@example.com');
      expect(component.members[0].isAdmin).toBe(true);
      expect(component.members[1].fullname).toBe('John Smith');
      expect(component.members[1].email).toBe('another@example.com');
      expect(component.members[1].isAdmin).toBe(false);
    });
  });

  describe('canRemove', () => {
    it('should return false for all members when connectRole is not Admin', () => {
      setupWithTwoMembers();
      component.connectRole = ConnectRoles.User;

      expect(component.canRemove(component.members[0])).toBe(false);
      expect(component.canRemove(component.members[1])).toBe(false);
    });

    it('should return false for the sole admin when connectRole is Admin', () => {
      setupWithTwoMembers();
      component.connectRole = ConnectRoles.Admin;

      expect(component.canRemove(component.members[0])).toBe(false);
    });

    it('should return true for a non-admin member when connectRole is Admin', () => {
      setupWithTwoMembers();
      component.connectRole = ConnectRoles.Admin;

      expect(component.canRemove(component.members[1])).toBe(true);
    });
  });

  describe('changing member role', () => {
    it('should promote member to Admin and call service with correct role when user is changed', () => {
      setupWithTwoMembers();
      const john = component.members[1];

      component.onMoreMenuItem('change', john.id);

      expect(projectServiceStub.changeRole).toHaveBeenCalledWith('1', john.id, ConnectRoles.Admin);
      expect(john.role).toBe(ConnectRoles.Admin);
      expect(john.isAdmin).toBe(true);
    });

    it('should demote member to User and call service with correct role when admin is changed', () => {
      setupWithTwoMembers();
      const jane = component.members[0];

      component.onMoreMenuItem('change', jane.id);

      expect(projectServiceStub.changeRole).toHaveBeenCalledWith('1', jane.id, ConnectRoles.User);
      expect(jane.role).toBe(ConnectRoles.User);
      expect(jane.isAdmin).toBe(false);
    });
  });

  describe('removing a member', () => {
    it('should remove member from list when remove is confirmed', () => {
      setupWithTwoMembers();
      const john = component.members[1];

      component.onMoreMenuItem('remove', john.id);
      component.confirmOk();

      expect(projectServiceStub.removeMember).toHaveBeenCalledWith('1', john.id);
      expect(component.members.length).toBe(1);
      expect(component.members.find((m) => m.id === john.id)).toBeUndefined();
    });
  });

  describe('inviting a member', () => {
    it('should add invited member to list and clear email field when invite succeeds', () => {
      setupWithTwoMembers();
      const newMember = {
        id: '3',
        email: 'new@example.com',
        firstName: 'New',
        lastName: 'User',
        role: ConnectRoles.User,
      };
      projectServiceStub.inviteMember.mockReturnValue(of(newMember) as any);
      component.inviteLogic.value = 'new@example.com';

      component.invite();

      expect(projectServiceStub.inviteMember).toHaveBeenCalledWith('1', 'new@example.com');
      expect(component.members.length).toBe(3);
      expect(component.members.find((m) => m.email === 'new@example.com')).toBeDefined();
      expect(component.inviteLogic.value).toBeUndefined();
    });
  });

  describe('validateInviteBlur', () => {
    it('should return true and leave no error when email field is empty', () => {
      setupWithTwoMembers();

      expect(component.inviteLogic.validateBlur()).toBe(true);
      expect(component.inviteLogic.hasError).toBe(false);
    });

    it('should return false and disable invite button when email exceeds maximum length', () => {
      setupWithTwoMembers();
      component.inviteLogic.value = 'a'.repeat(10) + '@' + 'b'.repeat(250);

      expect(component.validateInviteBlur()).toBe(false);
      expect(component.inviteDisabled).toBe(true);
    });

    it('should return false and set invalidEmailAddress error when email format is invalid', () => {
      setupWithTwoMembers();
      component.inviteLogic.value = 'a@b';

      expect(component.validateInviteBlur()).toBe(false);
      expect(component.inviteLogic.errorCode).toBe('invalidEmailAddress');
    });

    it('should return false and set emailAddressInProject error when email already exists in project', () => {
      setupWithTwoMembers();
      component.inviteLogic.value = 'another@example.com';

      expect(component.validateInviteBlur()).toBe(false);
      expect(component.inviteLogic.errorCode).toBe('emailAddressInProject');
    });

    it('should return true and clear error when email is valid and not already in project', () => {
      setupWithTwoMembers();
      component.inviteLogic.value = 'dev.b1@mxcloud.mxdev.pro';

      expect(component.validateInviteBlur()).toBe(true);
      expect(component.inviteLogic.hasError).toBe(false);
    });
  });

  describe('validateInviteKey', () => {
    it('should return true when field has no error', () => {
      expect(component.validateInviteKey()).toBe(true);
    });

    it('should clear error and return true when field is emptied after a validation error', () => {
      component.inviteLogic.value = 'a@b';
      component.validateInviteBlur();
      expect(component.inviteLogic.hasError).toBe(true);

      component.inviteLogic.setInitialValue('');

      expect(component.validateInviteKey()).toBe(true);
      expect(component.inviteLogic.hasError).toBe(false);
    });
  });

  describe('onKeyDown', () => {
    it('should trigger invite validation when Tab key is pressed', () => {
      component.inviteLogic.value = 'a@b';

      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);

      expect(component.inviteLogic.errorCode).toBe('invalidEmailAddress');
    });

    it('should trigger invite validation when Enter key is pressed', () => {
      component.inviteLogic.value = 'a@b';

      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(component.inviteLogic.errorCode).toBe('invalidEmailAddress');
    });

    it('should not trigger validation when a non-special key is pressed', () => {
      component.inviteLogic.value = 'a@b';

      component.onKeyDown({ key: 'x' } as KeyboardEvent);

      expect(component.inviteLogic.hasError).toBe(false);
    });
  });
});
