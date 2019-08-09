import { Component } from "@angular/core"
import { BsBaseModal } from "./bs-base-modal"

@Component({
  selector: "bs-simple-modal",
  templateUrl: "./bs-simple-modal.component.html",
  styleUrls: [
      "./bs-modal.css"
  ]
})
export class BsSimpleModalComponent extends BsBaseModal {
}