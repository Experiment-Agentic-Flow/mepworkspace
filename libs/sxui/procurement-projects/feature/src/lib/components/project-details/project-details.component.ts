import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxui/procurement-projects/model';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { Subject } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import { SlicePipe } from '@angular/common';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
  providers: [SlicePipe],
  standalone: false,
})
export class ProjectDetailsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() projectDetails: ProcurementProject;
  @Input() addressResponse: AddressResponse;
  @Output() editProjectClicked = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();

  projectDateForm: FormGroup;
  showMore: boolean = true;

  constructor(
    private formBuilder: FormBuilder,
    private slicePipe: SlicePipe
  ) {
    this.createProjectForm();
  }

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.projectDetails?.currentValue && this.startDateControl && this.completionDateControl) {
      const details = changes.projectDetails.currentValue;
      this.startDateControl.patchValue(details.startDate);
      this.startDateControl.disable();
      this.completionDateControl.patchValue(details.completionDate);
      this.completionDateControl.disable();
    }
  }

  get startDateControl() {
    return this.projectDateForm?.get('startDate');
  }

  get completionDateControl() {
    return this.projectDateForm?.get('completionDate');
  }

  createProjectForm() {
    this.projectDateForm = this.formBuilder.group({
      startDate: [],
      completionDate: [],
    });
  }

  onEditClicked() {
    this.editProjectClicked.emit();
  }

  showMoreClick(): void {
    this.showMore = !this.showMore;
  }

  getProjectDescription(): string {
    return this.projectDetails.description?.length > 115
      ? this.slicePipe.transform(this.projectDetails.description, 0, 115) + '...'
      : this.projectDetails.description;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
