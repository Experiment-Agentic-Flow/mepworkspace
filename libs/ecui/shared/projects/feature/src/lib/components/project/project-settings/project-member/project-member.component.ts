import { Component, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { ProjectService } from '@hcworkspace/ecui/shared/projects/data-access';
import { TextInputLogic, TextInputValidator, DropdownItem, BsConfirmModalComponent, ConfirmModalData, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-project-member',
    templateUrl: './project-member.component.html',
    styleUrls: ['./project-member.component.css'],
  standalone: false
})
export class ProjectMemberComponent {
    @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;
    @Input() connectRole: string = ConnectRoles.User;

    @Input() set projectId(value: string) {
        this._projectId = value;
        if (value) {
            this.projectService.getMembers(value).pipe(takeUntil(this.ngUnSubscribe)).subscribe(
                data => {
                    // Return ProjectMembersGroups
                    this.members = data.members.map((m: any) => new ConnectProjectMember(m));
                    this.members.sort((a, b) => FieldUtils.compareStrings(a.fullname, b.fullname))
                }
            );
        }
    }
    get projectId() { return this._projectId; }

    readonly maxEmailLength = 255;
    members: ConnectProjectMember[] = [];
    readonly inviteLogic = new TextInputLogic();
    moreMenuItems: DropdownItem[] = [];

    constructor(private projectService: ProjectService, private translation: TranslocoService) {
        this.inviteLogic.validateBlur = () => this.validateInviteBlur();    // Use mine instead
        this.inviteLogic.validatorKey = () => this.validateInviteKey();
    }

    ngOnInit() {
        this.translation.langChanges$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(() => this.loadMoreMenu());
        this.translation.events$.pipe(filter(e => e.type === 'translationLoadSuccess')).pipe(takeUntil(this.ngUnSubscribe)).subscribe(() => this.loadMoreMenu());
    }

    ngOnDestroy() {
        this.ngUnSubscribe.next();
        this.ngUnSubscribe.complete();
    }

    getRole(connectRole: string): string {
        return this.translation.translate(`projects.projectMember.${connectRole === ConnectRoles.Admin? 'admin' : 'user'}`);
    }

    get inviteDisabled(): boolean {
        return !this.inviteLogic.hasValue || this.inviteLogic.hasError;
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === KeyboardEventKey.Tab || event.key === KeyboardEventKey.Enter) {
            this.validateInviteBlur();
        }
    }

    validateInviteKey(): boolean {
        if (this.inviteLogic.hasError && this.inviteLogic.value.length === 0) {
            return TextInputValidator.clearErrorCode(this.inviteLogic);
        }
        return true;
    }

    validateInviteBlur(): boolean {
        if (!this.inviteLogic.hasValue) {
            return TextInputValidator.clearErrorCode(this.inviteLogic);
        }
        if (!TextInputValidator.validateMaxLength(this.inviteLogic, this.maxEmailLength)) return false;
        if (!this.inviteLogic.value.isEmail()) {
            this.inviteLogic.errorCode = 'invalidEmailAddress';
            return false;
        }
        const email = FieldUtils.toLocaleLowerCase(this.inviteLogic.value.trim());
        const person = this.members.firstOrDefault(m => FieldUtils.compareStrings(m.email, email, false, true) === 0); //m.email.toLocaleLowerCase().localeCompare(email)
        if (person) {
            this.inviteLogic.errorCode = 'emailAddressInProject';
            return false;
        }
        return TextInputValidator.clearErrorCode(this.inviteLogic);
    }

    invite() {
        if (this.inviting) return;

        this.inviting = true;
        const value = this.inviteLogic.value.trim();

        this.projectService.inviteMember(this._projectId, value).subscribe(person => {
            const member = new ConnectProjectMember(person);
            this.members.push(member);
            this.members.sort((a, b) => FieldUtils.compareStrings(a.fullname, b.fullname));
            this.inviteLogic.value = undefined;
            this.inviting = false;
        },
        () => {
            // TODO: Error message?
            this.inviting = false;
        })
    }
    private inviting: boolean = false;

    canRemove(member: ConnectProjectMember): boolean {
        return this.connectRole === ConnectRoles.Admin && (!member.isAdmin || (member.isAdmin && this.adminCount > 1));
    }

    onMoreMenuItem(key: string, userId: string) {
        if (key === 'change') {
            this.changeRole(userId);
            document.getElementById(`more-${userId}Button`)?.focus();
        } else {
            this.removeMember(userId);
        }
    }

    removeMember(userid: string) {
        this.userIdToRemove = userid;

        const data = new ConfirmModalData();
        data.width = '460px';

        data.title = this.translation.translate('projects.projectMember.removeTitle');
        data.paragraphs = [this.translation.translate('projects.projectMember.removePara')];

        const keywordToType = this.translation.translate("projects.projectMember.keywordToType");
        data.inputLabel = this.translation.translate("projects.projectMember.removeLabel", { keywordToType: keywordToType });
        data.confirmText = keywordToType;
        data.validatorBlur = (logic): boolean => {
            logic.value = logic.value.trim();
            return true;
        };

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('ok');

        this.confirmModal.init(data);
        this.confirmModal.show();
    }

    confirmOk() {
        this.projectService.removeMember(this._projectId, this.userIdToRemove).subscribe(
            () => {
                const member = this.members.mustFind(m => m.id === this.userIdToRemove);
                this.members.remove(member);
                this.confirmCancel();
            }
        );
    }

    confirmCancel() {
        this.userIdToRemove = undefined;
    }

    changeRole(userid: string) {
        const member = this.members.mustFind(m => m.id === userid);
        this.projectService.changeRole(this._projectId, userid, member.isAdmin? ConnectRoles.User : ConnectRoles.Admin).subscribe(
            () => {
                // Just flip role
                member.role = member.isAdmin? ConnectRoles.User : ConnectRoles.Admin;
            }
        );
    }

    private loadMoreMenu() {
        this.moreMenuItems.clear();
        let moreMenuItems = new DropdownItem(this.translation.translate('projects.projectMember.menuChange'));
        moreMenuItems.key = 'change';
        this.moreMenuItems.push(moreMenuItems);

        moreMenuItems = new DropdownItem(this.translation.translate('projects.projectMember.menuRemove'));
        moreMenuItems.key = 'remove';
        this.moreMenuItems.push(moreMenuItems);
    }

    private _projectId: string;
    private ngUnSubscribe = new Subject<void>();
    private get adminCount(): number { return this.members.filter(m => m.isAdmin).length; }
    private userIdToRemove: string;
}

export enum ConnectRoles {
    Admin = 'ADMIN',
    User = 'USER'
}

export class ConnectProjectMember {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;

    get fullname(): string { return this.firstName? `${this.firstName} ${this.lastName}` : this.email }
    get isAdmin(): boolean { return this.role === ConnectRoles.Admin }

    constructor(value: any) {
        this.id = value.id;
        this.email = value.email;
        this.firstName = value.firstName;
        this.lastName = value.lastName;
        this.role = value.role;
    }
}
