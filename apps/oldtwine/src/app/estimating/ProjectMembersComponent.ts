import { Component, OnInit, Input, Inject } from "@angular/core"
import { Location } from "@angular/common";
import { ActivatedRoute } from "@angular/router"
import { UserServiceClient } from "../../common/serviceClients/UserServiceClient"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { RoleServiceClient } from "../../common/serviceClients/RoleServiceClient"
import { connectRoles, ConnectHelper } from "../../common/utilities/ConnectHelper"
import { UserSystems } from "../../common/utilities/UserSystems"
import { SearchPersonLogic } from "./SearchPersonLogic"
import { InvitePersonsLogic, PersonToInvite } from "./InvitePersonsLogic"
import { forkJoin } from "rxjs"
import { LegacyTwineConfigService, LegacyTwineConfig } from "../../legacyTwineConfig";

@Component({
    selector: "project-members",
    templateUrl: "./ProjectMembersComponent.html",
    styleUrls: [
        "./ProjectMembersComponent.css"
    ]
})
export class ProjectMembersComponent implements OnInit {
    // TODO: Remove when switching to Lancer
    @Input() showExisting = true;

    @Input() inDetailTab = false;

    projectId: number;
    projectMembersGroups: any;
    currentGroup: any;
    groupMembers: any[];

    private readonly searchPersonLogic = new SearchPersonLogic();
    private readonly invitePersonsLogic = new InvitePersonsLogic(this.userSystems, this._legacyTwineConfig);

    constructor(
        private readonly location: Location,
        private readonly route: ActivatedRoute,
        private readonly userSystems: UserSystems,
        private readonly client: ProjectServiceClient,
        private readonly userClient: UserServiceClient,
        private readonly roleClient: RoleServiceClient,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig) {

        this.groupMembers = new Array<any>();

        if (this.client.hasOwnProperty("projectsLoaded")) {
            this.client.projectsLoaded.subscribe(
                // Use EMS users instread of the long list from TC
                // Also for users/roles loaded
                () => this.onProjectsLoaded()
            );
        }
    }

    ngOnInit(): void {
        this.route.paramMap
            .subscribe(params => {
                this.projectId = parseInt(Object.throwIfUndefined(params.get("projectId")));

                if (!this.client.busy && this.client.hasOwnProperty("projectsLoaded"))
                    this.onProjectsLoaded();
            });
    }

    private onProjectsLoaded() {

        forkJoin(
            this.client.getMembersGroups(this.projectId),
            this.roleClient.get(),
            this.userClient.get()
        ).subscribe(
            results => {
                const projectMembersGroups = results[0];
                const roles = results[1];
                const users = results[2];

                this.invitePersonsLogic.setRoles(roles);
                this.invitePersonsLogic.location = this.location;
                this.invitePersonsLogic.init();

                this.searchPersonLogic.init(users);
                this.searchPersonLogic.personSelected.subscribe(person => this.addPerson(person, true));

                if (projectMembersGroups) {
                    this.projectMembersGroups = projectMembersGroups;
                    this.invitePersonsLogic.location = this.location;

                    if (this.projectMembersGroups.members) {
                        // Use UserDto instead of TC Person
                        this.projectMembersGroups.members.forEach(m => {
                            const dto = users.firstOrDefault(u => u.email == m.email);
                            if (dto)
                                this.addPerson(dto, false);
                        });
                    }
                }
            },
            error => this.client.logError("Error getting project members ", error)
        );
    }

    private addPerson(personOrEmail: any, post: boolean) {
        const isEmail = typeof personOrEmail === "string";
        if (this.invitePersonsLogic.hasPerson(personOrEmail, isEmail))
            return;

        if (!isEmail) {
            const email = personOrEmail.email;
            this.invitePersonsLogic.addPersonNoDup(personOrEmail, isEmail);

            if (post) {
                this.client.inviteMember(this.projectId, email, ConnectHelper.userKey).subscribe(
                    data => {
                        this.projectMembersGroups.members.push(data);
                    },
                    error => this.client.logError(`Error inviting user ${email}`, error)
                );
            }
        }
        else if (post) {
            this.client.inviteMember(this.projectId, personOrEmail, ConnectHelper.userKey).subscribe(
                data => {
                    this.projectMembersGroups.members.push(data);
                    // p is Person
                    this.invitePersonsLogic.addPersonNoDup(data, false);
                },
                error => this.client.logError(`Error inviting user ${personOrEmail}`, error)
            );
        } else
            this.invitePersonsLogic.addPersonNoDup(personOrEmail, true);
    }

    onPersonRemoved(pi: PersonToInvite) {
        if (pi.person)
            this.removeMember(pi.person.id);
    }

    inviteEmail = "";
    inviteRole = "";

    inviteMember() {
        this.client.inviteMember(this.projectId, this.inviteEmail, this.inviteRole).subscribe(
            data => {
                this.projectMembersGroups.members.push(data);
                this.inviteEmail = "";
                this.inviteRole = "";
            },
            error => console.log(error)
        );
    }

    removeMember(id: string) {
        this.client.removeMember(this.projectId, id).subscribe(
            () => {
                const member = this.projectMembersGroups.members.mustFind(m => m.id === id);
                this.projectMembersGroups.members.remove(member);
            },
            error => console.log(error)
        );
    }

    projectRoles = connectRoles;

    onRoleChanged(newRole, memberId) {
        const member = this.projectMembersGroups.members.mustFind(m => m.id === memberId);
        this.client.changeMemberRole(this.projectId, memberId, newRole).subscribe(
            () => {
                member.role = newRole;
            },
            error => {
                alert(error.error);
                // TODO: Restore selected value on select
            }
        );
    }

    removeGroup(id: string) {
        this.client.removeGroup(this.projectId, id).subscribe(
            () => {
                const group = this.projectMembersGroups.groups.mustFind(g => g.id === id);
                this.projectMembersGroups.groups.remove(group);
                this.currentGroup = undefined;
                this.groupMembers.clear();
            },
            error => console.log(error)
        );
    }

    editGroup(id: string) {
        this.currentGroup = this.projectMembersGroups.groups.mustFind(g => g.id === id);
        this.client.getGroupMembers(this.projectId, this.currentGroup.id).subscribe(
            data => {
                if (data) {
                    this.groupMembers = data;
                }
            },
            error => console.log(error)
        );
    }

    closeGroup() {
        if (this.currentGroup) {
            this.currentGroup = null;
            this.groupMembers.clear();
        }
    }

    removeFromGroup(userId: string) {
        this.client.changeGroupMember(this.projectId, this.currentGroup.id, userId, false).subscribe(
            () => {
                const member = this.groupMembers.mustFind(gm => gm.id === userId);
                this.groupMembers.remove(member);
            },
            error => console.log(error)
        );
    }

    memberToAdd = "";

    addGroupMember() {
        const member = this.projectMembersGroups.members.mustFind(gm => gm.email === this.memberToAdd);
        this.client.changeGroupMember(this.projectId, this.currentGroup.id, member.id, true).subscribe(
            () => {
                this.groupMembers.push(member);
                this.memberToAdd = "";
            },
            error => console.log(error)
        );
    }

    groupName = "";

    createGroup() {
        this.client.createGroup(this.projectId, this.groupName).subscribe(
            data => {
                this.projectMembersGroups.groups.push(data);
                this.groupName = "";
            },
            error => console.log(error)
        );
    }
}
