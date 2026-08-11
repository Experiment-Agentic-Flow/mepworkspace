import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { combineLatest, debounceTime, distinctUntilChanged, map, Observable, Subject, takeUntil, tap } from 'rxjs';
import {
  CreateRequisitionRequest,
  CUSTOM_ITEM,
  CustomToastTypesEnum,
  DeliveryAddresses,
  mainRoutes,
  ProcurementProject,
  ProductItem,
} from '@hcworkspace/sxmobile/shared/model';
import { filter } from 'rxjs/operators';
import { Router } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { CustomToastControlService, PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

@Component({
  selector: 'mep-quick-list',
  templateUrl: './quick-list.component.html',
  styleUrl: './quick-list.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class QuickListComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('editNameInput') editNameInput!: ElementRef;

  private readonly unsubscribe$ = new Subject<void>();
  form: FormGroup;
  quickList: ProductItem[] = [];
  selectedProject: ProcurementProject;
  showSpinner: boolean = true;
  today = new Date().setHours(0, 0, 0, 0);
  isMobile: boolean = false;
  isTablet: boolean = false;
  deliveryAddresses: DeliveryAddresses[] = [];
  isNameEditing: boolean = false;
  isSecondFormPart: boolean = false;
  quickListName: string = '';
  maxRequisitionNameLength = 100;
  searchString: string;
  resetSearchField: boolean;
  protected readonly PopupTypes = PopupTypes;
  quickSearchPopupVisible$: Observable<boolean>;

  get isSubmitDisabled(): boolean {
    return this.quickList.some((item) => item?.quantity <= 0);
  }

  constructor(
    private readonly location: Location,
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly projectFacade: SxmobileProjectsFacade,
    private readonly quickListFacade: SxmobileQuickListFacade,
    private readonly breakpointObserver: BreakpointObserver,
    private readonly customToastControlService: CustomToastControlService,
    private readonly popupControlService: PopupControlService
  ) {}

  onCancelClick(): void {
    this.searchString = null;
    this.resetSearchField = true;
    this.showSpinner = false;
  }

  onSearchClick(searchString: string): void {
    this.searchString = searchString;

    if (this.searchString) {
      setTimeout(() => {
        this.projectFacade.refreshFacets();
        this.projectFacade.refreshProducts();
        this.projectFacade.clearAllFilters();
        this.popupControlService.switchPopup(true, PopupTypes.QuickSearch);
      }, 500);
    }
  }

  onQuickSearchClose(): void {
    this.searchString = '';
    this.resetSearchField = true;

    // timeout needed, to update value after popup close, to be able to trigger changes later again
    setTimeout(() => {
      this.resetSearchField = false;
    }, 200);
  }

  navigateBack(): void {
    this.quickListFacade.resetActiveQuickList();
    this.location.back();
  }

  navigateFormBack(): void {
    this.isSecondFormPart = false;
    this.isNameEditing = false;
  }

  goToProjects(): void {
    this.router.navigate(['/projects']);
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

    this.quickListFacade.isSubmitRequisitionSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.customToastControlService.showToast({
        message: 'Request was submitted successfully.',
        duration: 7000,
        customType: CustomToastTypesEnum.CustomSuccess,
        showCloseButton: true,
        width: 268,
        height: 42,
      });

      this.showSpinner = false;

      this.projectFacade.setActiveMainRoute(mainRoutes[1].id);
      this.projectFacade.setSelectedProject(this.selectedProject);
      this.router.navigate([mainRoutes[1].route]);
    });

    this.quickListFacade.isSubmitRequisitionFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.customToastControlService.showToast({
        message: 'Failed to submit request. Please try again',
        duration: 7000,
        customType: CustomToastTypesEnum.CustomError,
        showCloseButton: true,
        height: 42,
        width: 292,
      });

      this.showSpinner = false;
    });

    this.addressChangeHandler();

    this.quickSearchPopupVisible$ = this.popupControlService.showQuickSearchPopup;
  }

  ngAfterViewInit() {
    this.setFocus();
  }

  initForm(): void {
    this.form = this.fb.group({
      comment: new FormControl(null),
      deliverTo: new FormControl({ value: '', disabled: false }),
      needByDate: new FormControl(this.today),
      name: new FormControl(this.quickListName),
    });

    this.form
      .get('comment')
      .valueChanges.pipe(distinctUntilChanged(), debounceTime(300))
      .subscribe((comment) => {
        this.quickListFacade.updateQuickListComment(this.selectedProject.id, comment);
      });

    this.form
      .get('needByDate')
      .valueChanges.pipe(distinctUntilChanged(), debounceTime(300))
      .subscribe((selectedDate) => {
        this.quickListFacade.updateQuickListDate(this.selectedProject.id, selectedDate);
      });

    this.nameChangeHandler();
  }

  selectedProjectChangeHandler(): void {
    this.projectFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.showSpinner = true;

      this.selectedProject = project;

      if (project?.deliveryAddresses?.length > 0) {
        this.form.get('deliverTo')?.setValue(project?.deliveryAddresses[0].id);
        this.deliveryAddresses = project?.deliveryAddresses;

        if (project?.deliveryAddresses.length <= 1) {
          this.form.get('deliverTo')?.disable();
        } else {
          this.form.get('deliverTo')?.enable();
        }
        this.showSpinner = false;
      }
    });
  }

  quickListsDataHandler(): void {
    combineLatest([this.quickListFacade.getQuickLists$, this.projectFacade.selectedProject$])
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
              ?.patchValue(new Date(quickLists[selectedProject?.id]?.date).setHours(0, 0, 0, 0));
          }

          if (quickLists[selectedProject?.id]?.address && quickLists[selectedProject?.id]?.address?.length > 0) {
            this.form.get('deliverTo')?.patchValue(quickLists[selectedProject?.id]?.address);
          }

          if (
            quickLists[selectedProject?.id]?.name &&
            quickLists[selectedProject?.id]?.name.length <= this.maxRequisitionNameLength
          ) {
            this.form.get('name')?.setValue(quickLists[selectedProject?.id]?.name);
          } else {
            const date = new Date();
            const dateCreation = date.toLocaleDateString('en-US', {
              month: '2-digit',
              day: '2-digit',
              year: 'numeric',
            });
            const timeCreation = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

            const quickListName = `Field Requisition ${dateCreation}, ${timeCreation}`;

            this.form.get('name')?.setValue(quickListName);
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
    this.showSpinner = true;
    const needByDateValue = this.form.get('needByDate')?.value;
    const selectedDate = new Date(needByDateValue);
    const utcMidnight = new Date(
      Date.UTC(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate())
    ).toISOString();

    let payload: CreateRequisitionRequest = {
      projectId: this.selectedProject.id,
      requisitionName: this.quickListName,
      deliveryAddressId: this.form.get('deliverTo')?.value,
      items: this.prepareRequisitionItems(),
      needByDate: utcMidnight,
    };

    if (this.form.get('comment')?.value?.trim() !== '') {
      payload = { ...payload, comment: this.form.get('comment')?.value };
    }

    payload = { ...payload, comment: `${payload.comment?.trim() || ''}` };

    this.quickListFacade.submitQuickList(payload);
  }

  onNextClick(): void {
    this.isSecondFormPart = true;
    this.isNameEditing = false;
  }

  prepareRequisitionItems(): ProductItem[] {
    const propertiesToRemove = [
      'commodityName',
      'countryOfOriginName',
      'size',
      'material',
      'thumbnail',
      'isCustom',
      'id',
      'image',
    ];

    return this.quickList.map((item) => {
      const transformedItem = Object.keys(item)
        .filter((key) => !propertiesToRemove.includes(key) && key !== 'productName')
        .reduce((obj, key) => {
          obj[key] = item[key];
          return obj;
        }, {} as ProductItem);

      return transformedItem;
    });
  }

  addCustomItemToQuickList(): void {
    const customItem = { ...CUSTOM_ITEM, id: new Date().getTime().toString() };

    this.quickListFacade.addToQuickList(this.selectedProject.id, customItem);
  }

  addressChangeHandler(): void {
    this.form
      .get('deliverTo')
      ?.valueChanges.pipe(
        takeUntil(this.unsubscribe$),
        debounceTime(100),
        distinctUntilChanged(),
        filter((address) => address && address.length > 0)
      )
      .subscribe((address) => {
        this.quickListFacade.updateQuickListDeliveryAddress(this.selectedProject.id, address);
      });
  }

  nameChangeHandler(): void {
    this.form
      .get('name')
      ?.valueChanges.pipe(takeUntil(this.unsubscribe$), debounceTime(100), distinctUntilChanged())
      .subscribe((name) => {
        if (name?.length > 0) {
          this.quickListFacade.updateRequisitionName(this.selectedProject.id, name);
          this.quickListName = name.trim();
        }
      });
  }

  startEditName(): void {
    this.isNameEditing = true;

    if (!this.form.get('name')?.value?.length) {
      this.form.get('name').setValue(this.quickListName);
    }

    this.setFocus();
  }

  setFocus(): void {
    // Wait for the next change detection cycle to set focus
    setTimeout(() => {
      this.editNameInput?.nativeElement.focus();
    }, 100);
  }

  onNameChangeFocusOut(): void {
    if (!this.quickListName?.trim().length && this.isNameEditing) {
      this.isNameEditing = false;

      return;
    }

    if (!this.form.get('name')?.value?.length) {
      this.form.get('name').setValue(this.quickListName);
    }

    this.isNameEditing = false;
  }

  // TrackBy function to optimize rendering of quick-list items
  trackByProductId(index: number, item: ProductItem): string {
    return item.id;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
