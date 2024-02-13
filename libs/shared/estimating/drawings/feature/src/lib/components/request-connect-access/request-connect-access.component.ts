import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

@Component({
  selector: 'mep-request-connect-access',
  templateUrl: './request-connect-access.component.html',
  styleUrls: ['./request-connect-access.component.scss'],
})
export class RequestConnectAccessComponent {
  @Output() close = new EventEmitter();
  @Input() projectId: string;

  constructor(private projectFacade: ProjectsFacade) {}

  requestAccessConnectProject() {
    this.projectFacade.requestAccess(this.projectId);
    this.onClose();
  }

  onClose() {
    this.close.emit();
  }
}
