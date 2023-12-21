import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxui/procurement-projects/model';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { Subject } from 'rxjs';
import { FormBuilder, FormGroup } from "@angular/forms";

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() projectDetails: ProcurementProject;
  @Input() addressResponse: AddressResponse;
  @Output() editProjectClicked = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();

  projectDateForm: FormGroup;
  showMore: boolean = true;

  constructor(private formBuilder: FormBuilder) {
    this.createProjectForm();
  }

  ngOnInit(): void {
  }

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

  showProjectDetailsAddresses(): boolean {
    return !!(this.addressResponse.address ||
      this.addressResponse.addressLine2 ||
      this.addressResponse.city ||
      this.addressResponse.state ||
      this.addressResponse.postalCode ||
      this.addressResponse.country);
  }

  onEditClicked() {
    this.editProjectClicked.emit();
  }

  showMoreClick(): void {
    this.showMore = !this.showMore;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
