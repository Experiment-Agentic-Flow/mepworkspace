// This is a component to use for development experimentation.  You should not check in any changes to this component.
//
// This just provides an easy way to add a test page to Twine.  This could be used for testing an
// idea or a quick page for executing an action.  Whatever you want.  Play away.

import { Component } from "@angular/core";

@Component({
  // tslint:disable-next-line: component-selector
    selector: "sandbox",
    templateUrl: "./sandbox.component.html",
    styleUrls: [
        "./sandbox.component.css"
    ],
  standalone: false
})
export class SandBoxComponent {


}
