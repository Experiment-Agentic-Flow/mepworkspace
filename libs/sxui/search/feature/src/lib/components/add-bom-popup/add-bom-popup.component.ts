import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { AddNewBomModel, BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { map } from 'rxjs/operators';
import { BomsService } from '@hcworkspace/sxui/procurement-projects/feature';

@Component({
  selector: 'mep-add-bom-popup',
  templateUrl: './add-bom-popup.component.html',
  styleUrls: ['./add-bom-popup.component.scss'],
})
export class AddBomPopupComponent implements OnInit {
  @Input() popupVisible: boolean;
  @Input() projectId: string;
  readonly translationBaseSelector: string = 'sxuiSearchContentProvider.addItemsToBom';
  showSpinner = false;
  addNewBomForm: FormGroup;
  selectedBom: BomModel;
  applicationName: string = 'SupplierXchange';
  DESCRIPTION_MAX_LENGTH = 100;
  boms$: Observable<BomModel[]>;
  bomId: string;

  @Output() closeAddBomPopup = new EventEmitter();
  @Output() addNewBomWithItems: EventEmitter<string> = new EventEmitter<string>();

  private readonly unsubscribe$ = new Subject<void>();

  constructor(private formBuilder: FormBuilder,
              private projectFacade: SxuiProjectsFacade,
              private toastService: MepToastService,
              private translocoService: TranslocoService,
              private bomService: BomsService
  ) {
    this.boms$ = this.projectFacade.boms$.pipe(map(response => response?.items));
  }

  get submitDisabled() {
    return this.addNewBomForm.invalid;
  }

  get bomNameControl() {
    return this.addNewBomForm?.get('bomName');
  }

  get bomDescriptionControl() {
    return this.addNewBomForm?.get('bomDescription');
  }

  ngOnInit(): void {
    this.setAddBomItemsForm();

    this.projectFacade.isAddNewBomSuccess$.subscribe(({ bomId }) => {
      this.bomId = bomId;
      this.bomService.loadAllBoms(this.projectId);
    });

    this.projectFacade.isAddNewBomFailure$.subscribe(() => {
      this.toastService.error(this.translocoService.translate(`${this.translationBaseSelector}.bomCreationFailed`));
    })

    this.boms$.subscribe((boms: BomModel[]) => {
      const bom = boms?.find((bom) => bom.id === this.bomId);

      if (bom) {
        this.projectFacade.bomSelected(bom);
        this.addNewBomWithItems.emit(bom.id);
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  submitForm(): void {
    this.showSpinner = true;

    const bomData: AddNewBomModel = {
      name: this.bomNameControl?.value,
      description: this.bomDescriptionControl.value,
      applicationName: this.applicationName,
      projectId: this.projectId,
    };

    this.projectFacade.addNewBom(bomData);
  }

  closePopup(): void {
    this.closeAddBomPopup.emit();
  }

  setAddBomItemsForm() {
    this.addNewBomForm = this.formBuilder.group({
      bomName: new FormControl(null, [Validators.required]),
      bomDescription: new FormControl(null),
    });
  }
}
