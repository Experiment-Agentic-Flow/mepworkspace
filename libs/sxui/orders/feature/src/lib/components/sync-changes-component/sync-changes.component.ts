import {Component, Input} from "@angular/core";

@Component({
  selector: 'mep-sync-changes',
  templateUrl: './sync-changes.component.html',
  styleUrls: ['./sync-changes.component.scss'],
})
export class SyncChangesComponent {

  @Input() message: string;

}
