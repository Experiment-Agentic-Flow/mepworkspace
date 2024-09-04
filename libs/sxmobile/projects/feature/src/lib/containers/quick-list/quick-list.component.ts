import { Component, OnDestroy, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Subject, takeUntil } from 'rxjs';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { RelationshipStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';
import { MOCK_PRODUCT_MATERIALS } from '../../assets/constants/product-info.contstans';

@Component({
  selector: 'mep-quick-list',
  templateUrl: './quick-list.component.html',
  styleUrl: './quick-list.component.scss',
})
export class QuickListComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  form: FormGroup;

  selectedProject: ProcurementProject;
  showSpinner: boolean = true;
  today = new Date().setHours(0, 0, 0, 0);

  constructor(
    private location: Location,
    private fb: FormBuilder,
    private projectFacade: SxmobileProjectsFacade
  ) {}

  navigateBack(): void {
    this.location.back();
  }

  ngOnInit() {
    this.form = this.fb.group({
      comment: new FormControl(''),
      deliverTo: new FormControl({ value: '', disabled: true }),
      needByDate: new FormControl(new Date().setHours(0, 0, 0, 0)),
    });

    this.projectFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      if(project?.formattedAddress) {
        this.selectedProject = project;

        this.form.get('deliverTo').setValue(project?.formattedAddress);
        this.showSpinner = false;
      }
    });
  }

  onFormSubmit(): void {}

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  protected readonly statusList = RelationshipStatusEnum;
  protected readonly MOCK_PRODUCT_MATERIALS = MOCK_PRODUCT_MATERIALS;
}
