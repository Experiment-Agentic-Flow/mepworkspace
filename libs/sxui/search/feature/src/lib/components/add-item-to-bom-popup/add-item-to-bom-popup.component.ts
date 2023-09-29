import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { BomLineInterface } from '@hcworkspace/sxui/search/feature';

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

  constructor(private formBuilder: FormBuilder, private projectFacade: SxuiProjectsFacade) {
    this.boms$ = this.projectFacade.boms$;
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
    this.setAddBomItemsFormForm();

    this.projectFacade.allUserProjects$.pipe(take(1)).subscribe((projects) => {
      this.projectList = projects;
      this.projectDisplayList = projects.map((x: ProjectResponse) => x.name);
    });

    this.boms$.pipe().subscribe((boms: BomModel[]) => {
      this.showSpinner = false;
      this.bomDisplayList = boms;
    });
  }

  onValueChanged(e: any) {
    this.selectedBom = e.value;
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
    this.showSpinner = true;

    this.projectFacade.selectProject(this.assignedProjectId);
    this.projectFacade.loadBoms(this.assignedProjectId);
  }

  submitForm(): void {
    this.showSpinner = true;
    const bom: BomModel = this.bomDisplayList.find((bom) => bom.id === this.selectBomControl.value);
    this.projectFacade.bomSelected(bom);
    this.addNewItems.emit(this.selectBomControl?.value);
  }

  addNewBomLines(bomId: string, value: BomLineInterface[]) {
    this.projectFacade.addNewBomLines(bomId, value);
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

  private setAddBomItemsFormForm() {
    this.addBomItemsForm = this.formBuilder.group({
      assignedProject: new FormControl(null, [Validators.required]),
      selectBom: new FormControl(null, [Validators.required]),
    });
  }
}
