import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: 'mep-more-button',
  templateUrl: './more-button.component.html',
  styleUrls: ['./more-button.component.scss'],
})
export class MoreButtonComponent {

  @Output() click = new EventEmitter();
  @Input() id = 'moreBtn';

}
