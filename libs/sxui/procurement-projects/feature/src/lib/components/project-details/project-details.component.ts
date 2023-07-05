import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxui/procurement-projects/model';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
  @Input() projectDetails: ProcurementProject;
  @Input() addressResponse: AddressResponse;
  @Output() editProjectClicked = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();

  constructor() {}

  ngOnInit(): void {
  }

  onEditClicked() {
    this.editProjectClicked.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
