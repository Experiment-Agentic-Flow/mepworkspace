import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { combineLatest, Observable, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-add-item-to-bom-popup',
  templateUrl: './add-item-to-bom-popup.component.html',
  styleUrls: ['./add-item-to-bom-popup.component.scss'],
})
export class AddItemToBomPopupComponent implements OnDestroy {
  @Input() popupVisible: boolean;
  readonly translationBaseSelector: string = 'sxuiSearchContentProvider.addItemsToBom';
  showSpinner = false;
  addBomItemsForm: FormGroup;
  projectList = [];
  boms$: Observable<BomModel[]>;
  bomDisplayList: BomModel[] = [];
  projectDisplayList: string[] = [];
  selectedBom: BomModel;
  isAddNewBomPopupOpened: boolean;

  @Output() addNewItems: EventEmitter<string> = new EventEmitter<string>();
  @Output() closePopup = new EventEmitter();
  @Output() openAddBomPopupTrigger = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService) {
  }

  get submitDisabled() {
    return this.addBomItemsForm.invalid;
  }

  get assignToProjectControl() {
    return this.addBomItemsForm?.get('assignedProject');
  }

  get selectBomControl() {
    return this.addBomItemsForm?.get('selectBom');
  }

  get assignedProjectId() {
    return this.projectList.find((x) => x.name === this.assignToProjectControl?.value)?.id;
  }

  ngOnInit(): void {
    this.setAddBomItemsForm();

    this.stateService.allUserProjects$.pipe(take(1)).subscribe((projects) => {
      this.projectList = projects;
      this.projectDisplayList = projects.map((x: ProjectResponse) => x.name);
    });

    this.stateService.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
      if (response && response.pageNumber === response.totalPages) {
        this.bomDisplayList = response?.items;
        this.showSpinner = false;
      }
    });

    combineLatest([this.stateService.isAddNewBomLinesFailure$, this.stateService.isLoadBomsFailure$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isAddNewBomLinesFailure, isLoadBomsFailure, , ]) => {
        if(isAddNewBomLinesFailure || isLoadBomsFailure) {
          this.showSpinner = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.isAddNewBomPopupOpened = false;
  }

  onClose() {
    this.closePopup.emit();
    this.addBomItemsForm.reset();
  }

  getBomsByProjectId(): void {
    if (this.assignedProjectId) {
      this.showSpinner = true;
      this.stateService.selectProject(this.assignedProjectId);
      this.stateService.loadAllBoms(this.assignedProjectId);
    }
  }

  submitForm(): void {
    this.showSpinner = true;
    const bom: BomModel = this.bomDisplayList.find((bom) => bom.id === this.selectBomControl.value);
    this.stateService.bomSelected(bom);
    this.addNewItems.emit(this.selectBomControl?.value);
  }

  openAddBomPopup(): void {
    // Manually closing ng-select dropdown on button click inside dropdown
    this.isAddNewBomPopupOpened = false;
    setTimeout(() => {
      // Resetting the 'isOpen' dropdown value
      this.isAddNewBomPopupOpened = null;
    }, 500);

    this.openAddBomPopupTrigger.emit();
  }

  setAddBomItemsForm() {
    this.addBomItemsForm = this.formBuilder.group({
      assignedProject: new FormControl(null, [Validators.required]),
      selectBom: new FormControl(null, [Validators.required]),
    });
  }
}
