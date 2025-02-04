import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss',
})
export class ProjectDetailsComponent {
  @Input() project: ProcurementProject;
  @Input() displaySearchInput: boolean;
  @Output() emitOpenPopup = new EventEmitter<boolean>();

  constructor(private router: Router) {}

  navigateBack(): void {
    this.router.navigate(['..']);
  }

  openProjectPopup(): void {
    this.emitOpenPopup.emit(true);
  }
}
