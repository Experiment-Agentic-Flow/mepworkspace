import { Component, PipeTransform, Pipe } from "@angular/core"
import { UserSystems } from "../../common/utilities/UserSystems"
import { DomSanitizer } from "@angular/platform-browser";

@Pipe({ name: 'safe' })
export class SafePipe implements PipeTransform {
    constructor(private sanitizer: DomSanitizer) { }
    transform(url) {
        return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
}

@Component({
    selector: "user-profile",
    templateUrl: "./UserProfileComponent.html",
    styleUrls: [
        "./UserProfileComponent.css"
    ]
})
export class UserProfileComponent {
    constructor(readonly userSystems: UserSystems) {
    }

    compliance = "https://app.stage.connect.trimble.com/#/compliance"

    onFrameLoad() {
        console.log("profile frame loaded");
        const iframe: HTMLIFrameElement = <HTMLIFrameElement>document.getElementById("profile");
        // Can't access another frame's elements since A4 blocks it
        /*const elmnt = iframe.contentWindow.document.getElementById("companyName");
        console.log(elmnt);*/
    }
}
