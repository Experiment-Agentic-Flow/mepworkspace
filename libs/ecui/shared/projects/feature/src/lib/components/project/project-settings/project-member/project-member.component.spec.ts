import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { KeyboardEventKey, TextInputComponent, PrimaryButtonComponent, MoreMenuComponent, BsConfirmModalComponent } from '@hcworkspace/ecui/ui-common';
import { ProjectService } from '@hcworkspace/ecui/shared/projects/data-access';
import { ProjectMemberComponent, ConnectRoles } from './project-member.component';

describe(ProjectMemberComponent.name, () => {
    let component: ProjectMemberComponent;
    let fixture: ComponentFixture<ProjectMemberComponent>;

    beforeEach(async () => {
        const projectServiceStub = <any>{
            getMembers(id) {},
            inviteMember(id, email) { return of({}) },
            removeMember(id, userId) { return of(null) },
            changeRole(id, userId, role) {}
        };

        await TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule, FormsModule, 
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              RouterTestingModule
            ],
            declarations: [
                ProjectMemberComponent, 
                MockComponent(TextInputComponent), MockComponent(PrimaryButtonComponent), 
                MockComponent(MoreMenuComponent), MockComponent(BsConfirmModalComponent)
            ],
            providers: [
                { provide: ProjectService, useFactory: () => projectServiceStub },
                provideZoneChangeDetection()
            ]
        })
        .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ProjectMemberComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
        expect(component.projectId).toBeUndefined();
        expect(component.members.length).toBe(0);
        expect(component.getRole(ConnectRoles.Admin)).toBeDefined();
        expect(component.getRole(ConnectRoles.User)).toBeDefined();
        expect(component.inviteDisabled).toBeTruthy();
    });

    it('can manage members', () => {
        const stub = TestBed.inject(ProjectService);
        const spy = spyOn(stub, 'getMembers');
        spy.and.returnValue(of({
            members: [
                {id: '1', email: 'someone@example.com', firstName: 'Jane', lastName: 'Doe', role: ConnectRoles.Admin},
                {id: '2', email: 'another@example.com', firstName: 'John', lastName: 'Smith', role: ConnectRoles.User}
            ]
        }) as any);
        const spy1 = spyOn(stub, 'changeRole').and.returnValue(of(component.members[1]) as any);

        component.projectId = '1';
        expect(spy).toHaveBeenCalled();
        expect(component.members.length).toBe(2);
        expect(component.canRemove(component.members[0])).toBeFalsy();

        component.connectRole = ConnectRoles.Admin;
        fixture.detectChanges();
        expect(component.canRemove(component.members[0])).toBeFalsy();
        expect(component.canRemove(component.members[1])).toBeTruthy();

        const john = component.members[1];
        component.onMoreMenuItem('change', john.id);
        expect(spy1).toHaveBeenCalled();
        expect(john.role).toBe(ConnectRoles.Admin);

        component.changeRole(john.id);
        expect(john.isAdmin).toBeFalsy();
        
        component.onMoreMenuItem('remove', john.id);
        component.confirmOk();
        expect(component.members.length).toBe(1);

        component.inviteLogic.value = john.email;
        component.invite();
        expect(component.members.length).toBe(2);
    });

    it('validateInviteBlur/Key', () => {
        const stub = TestBed.inject(ProjectService);
        const spy = spyOn(stub, 'getMembers');
        spy.and.returnValue(of({
            members: [
                {id: '1', email: 'someone@example.com', firstName: 'Jane', lastName: 'Doe', role: ConnectRoles.Admin},
                {id: '2', email: 'another@example.com', firstName: 'John', lastName: 'Smith', role: ConnectRoles.User}
            ]
        }) as any);

        component.projectId = '1';
        expect(component.inviteLogic.validateBlur()).toBeTruthy();
        expect(component.validateInviteKey()).toBeTruthy();

        component.inviteLogic.value = 'a'.repeat(10) + '@' + 'b'.repeat(250);
        expect(component.validateInviteBlur()).toBeFalsy();
        expect(component.inviteDisabled).toBeTruthy();

        component.inviteLogic.value = 'a@b';
        expect(component.validateInviteBlur()).toBeFalsy();

        component.inviteLogic.value = 'another@example.com';
        expect(component.validateInviteBlur()).toBeFalsy();

        component.inviteLogic.setInitialValue('');
        expect(component.validateInviteKey()).toBeTruthy();
        
        component.inviteLogic.value = 'dev.b1@mxcloud.mxdev.pro';
        expect(component.validateInviteBlur()).toBeTruthy();

        component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);
        component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    });
})
