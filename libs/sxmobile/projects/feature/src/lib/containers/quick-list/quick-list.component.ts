import { Component, OnDestroy, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { combineLatest, map, Subject, takeUntil } from 'rxjs';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/projects/model';
import { RelationshipStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';
import { MOCK_PRODUCT_MATERIALS } from '../../assets/constants/product-info.contstans';
import { filter } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-quick-list',
  templateUrl: './quick-list.component.html',
  styleUrl: './quick-list.component.scss',
})
export class QuickListComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  form: FormGroup;
  quickList: ProductItem[] = [];

  selectedProject: ProcurementProject;
  showSpinner: boolean = true;
  today = new Date().setHours(0, 0, 0, 0);

  constructor(
    private location: Location,
    private fb: FormBuilder,
    private router: Router,
    private projectFacade: SxmobileProjectsFacade
  ) {}

  navigateBack(): void {
    this.location.back();
  }

  goToProject(): void {
    this.router.navigate([`/projects/${this.selectedProject.id}`]);
  }

  ngOnInit() {
    this.form = this.fb.group({
      comment: new FormControl(''),
      deliverTo: new FormControl({ value: '', disabled: true }),
      needByDate: new FormControl(new Date().setHours(0, 0, 0, 0)),
    });

    this.projectFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.showSpinner = true;

      if (project?.formattedAddress) {
        this.selectedProject = project;

        this.form.get('deliverTo').setValue(project?.formattedAddress);
        this.showSpinner = false;
      }
    });

    combineLatest([this.projectFacade.getQuickLists$, this.projectFacade.selectedProject$])
      .pipe(
        filter(([quickLists, selectedProject]) => {
          return quickLists !== undefined && selectedProject !== undefined;
        }),
        map(([quickLists]) => {
          return quickLists[this.selectedProject?.id] || [];
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((entries) => {
        this.quickList = [...entries];
        this.showSpinner = false;
      });
  }

  onFormSubmit(): void {}

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  protected readonly statusList = RelationshipStatusEnum;
  protected readonly MOCK_PRODUCT_MATERIALS = MOCK_PRODUCT_MATERIALS;
}
