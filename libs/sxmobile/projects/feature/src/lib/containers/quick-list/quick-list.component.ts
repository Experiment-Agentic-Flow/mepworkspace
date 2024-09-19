import { Component, OnDestroy, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { combineLatest, debounceTime, distinctUntilChanged, map, Subject, takeUntil, tap } from 'rxjs';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/projects/model';
import { filter } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { CUSTOM_ITEM } from '@hcworkspace/sxmobile/projects/feature';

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
  isMobile: boolean = false;
  isTablet: boolean = false;
  formattedAddresses: string[] = [];

  constructor(
    private location: Location,
    private fb: FormBuilder,
    private router: Router,
    private projectFacade: SxmobileProjectsFacade,
    private toastService: MepToastService,
    private breakpointObserver: BreakpointObserver
  ) {}

  navigateBack(): void {
    this.location.back();
  }

  goToProject(): void {
    this.router.navigate([`/projects/${this.selectedProject.id}`]);
  }

  ngOnInit() {
    this.initForm();
    this.selectedProjectChangeHandler();

    this.quickListsDataHandler();

    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.Tablet])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        this.isMobile = result.breakpoints[Breakpoints.Handset];
        this.isTablet = result.breakpoints[Breakpoints.Tablet];
      });
  }

  initForm(): void {
    this.form = this.fb.group({
      comment: new FormControl(null),
      deliverTo: new FormControl({ value: '', disabled: false }),
      needByDate: new FormControl(this.today),
    });

    this.form
      .get('comment')
      .valueChanges.pipe(distinctUntilChanged(), debounceTime(300))
      .subscribe((comment) => {
        this.projectFacade.updateQuickListComment(this.selectedProject.id, comment);
      });

    this.form
      .get('needByDate')
      .valueChanges.pipe(distinctUntilChanged(), debounceTime(300))
      .subscribe((selectedDate) => {
        this.projectFacade.updateQuickListDate(this.selectedProject.id, selectedDate);
      });
  }

  selectedProjectChangeHandler(): void {
    this.projectFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.showSpinner = true;

      if (project?.formattedDeliveryAddresses?.length > 0) {
        this.selectedProject = project;
        this.form.get('deliverTo')?.setValue(project?.formattedDeliveryAddresses[0]);
        this.formattedAddresses = project?.formattedDeliveryAddresses;
        
        if (project?.formattedDeliveryAddresses.length <= 1) {
          this.form.get('deliverTo')?.disable();
        } else {
          this.form.get('deliverTo')?.enable();
        }
        this.showSpinner = false;
      }
    });
  }

  quickListsDataHandler(): void {
    combineLatest([this.projectFacade.getQuickLists$, this.projectFacade.selectedProject$])
      .pipe(
        filter(([quickLists, selectedProject]) => {
          return quickLists !== undefined && selectedProject !== undefined;
        }),
        tap(([quickLists, selectedProject]) => {
          const comment = this.form.get('comment').value;
          const selectedDate = this.form.get('needByDate').value;

          if (comment !== quickLists[selectedProject?.id]?.comment) {
            this.form.get('comment')?.setValue(quickLists[selectedProject?.id]?.comment);
          }

          if (!!quickLists[selectedProject?.id]?.date && selectedDate !== quickLists[selectedProject?.id]?.date) {
            this.form
              .get('needByDate')
              ?.patchValue(
                quickLists[selectedProject?.id]?.date
                  ? new Date(quickLists[selectedProject?.id]?.date).setHours(0, 0, 0, 0)
                  : this.today
              );
          }

          return [quickLists, selectedProject];
        }),
        map(([quickLists, selectedProject]) => {
          return quickLists[selectedProject?.id]?.items || [];
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quickList) => {
        this.quickList = [...quickList];
        this.showSpinner = false;
      });
  }

  onFormSubmit(): void {
    this.projectFacade.submitQuickList(this.selectedProject.id);

    //TODO: replace with API call response action
    this.toastService.success('Request was submitted successfully.', null, 1000);
  }

  addCustomItemToQuickList(): void {
    const customItem = { ...CUSTOM_ITEM, id: new Date().getTime().toString() };

    this.projectFacade.addToQuickList(this.selectedProject.id, customItem);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
