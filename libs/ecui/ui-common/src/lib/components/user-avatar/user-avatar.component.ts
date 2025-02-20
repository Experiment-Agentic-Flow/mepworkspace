import { Component, Input } from "@angular/core"

@Component({
  // tslint:disable-next-line: component-selector
    selector: "user-avatar",
    templateUrl: "./user-avatar.component.html",
    styleUrls: [
        "./user-avatar.component.css"
    ],
  standalone: false
})
export class UserAvatarComponent {
    static readonly constEmailMember = "EmailMember.png"
    @Input() id: string;
    @Input() width = "32px";
    @Input() height = "32px";
    @Input() avatar: string;
    @Input() firstLetter: string;
    usesEmailMember = false;

    ngOnInit() {
        // The image may not cover user's 1st letter, so don't use the span
        // tslint:disable-next-line: triple-equals
        this.usesEmailMember = this.avatar != null && this.avatar.indexOf(UserAvatarComponent.constEmailMember) != -1;
    }
}
