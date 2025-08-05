import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { BomModel, AddNewBomModel } from '@hcworkspace/sxui/search/model';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { map } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-add-bom-popup',
  templateUrl: './add-bom-popup.component.html',
  styleUrls: ['./add-bom-popup.component.scss'],
  standalone: false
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
              private toastService: MepToastService,
              private translocoService: TranslocoService,
              private stateService: StateService
  ) {
    this.boms$ = this.stateService.boms$.pipe(map(response => response?.items));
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

    this.stateService.addNewBom(bomData);

    this.stateService.isAddNewBomSuccess$.subscribe(({ bomId }) => {
      this.bomId = bomId;
      this.stateService.loadAllBoms(this.projectId);
    });

    this.stateService.isAddNewBomFailure$.subscribe(() => {
      this.toastService.error(this.translocoService.translate(`${this.translationBaseSelector}.bomCreationFailed`));
    })

    this.boms$.subscribe((boms: BomModel[]) => {
      const bom = boms?.find((bom) => bom.id === this.bomId);

      if (bom) {
        this.stateService.bomSelected(bom);
        this.addNewBomWithItems.emit(bom.id);
      }
    });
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
