import { Component } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Component({
  selector: 'mep-delete-takeoff-popup',
  templateUrl: './delete-takeoff-popup.component.html',
  styleUrls: ['./delete-takeoff-popup.component.scss'],
  standalone: false
})
export class DeleteTakeOffPopupComponent {
  promptDeleteLinkedGroupId$ = this.annotationsFacade.promptDeleteLinkedGroupId$;

  constructor(private annotationsFacade: AnnotationsFacade) {}

  confirm() {
    this.annotationsFacade.confirmDeleteLinkedGroup();
  }

  cancel() {
    this.annotationsFacade.cancelDeleteLinkedGroup();
  }
}
