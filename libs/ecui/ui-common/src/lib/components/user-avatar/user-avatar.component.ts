import { Component, Input } from "@angular/core"
import { NgIf } from "@angular/common";

@Component({
    selector: "user-avatar",
    templateUrl: "./user-avatar.component.html",
    styleUrls: [
        "./user-avatar.component.css"
    ],
    imports: [NgIf]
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
        this.usesEmailMember = this.avatar != null && this.avatar.indexOf(UserAvatarComponent.constEmailMember) != -1;
    }
}
