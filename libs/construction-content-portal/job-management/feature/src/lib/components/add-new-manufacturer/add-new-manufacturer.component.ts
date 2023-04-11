import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { CountryModel, ManufacturerModel, DialogNameEnum } from '@hcworkspace/construction-content-portal/job-management/model';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import manufacturersList from './../../assets/json/manufacturersList.json';
import countriesList from './../../assets/json/countriesList.json';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
@Component({
  selector: 'mep-add-new-manufacturer',
  templateUrl: './add-new-manufacturer.component.html',
  styleUrls: ['./add-new-manufacturer.component.scss']
})

export class AddNewManufacturerComponent implements OnInit {
  public addNewMfrForm: FormGroup;
  public manufacturersList: ManufacturerModel[];
  public countries: CountryModel[];
  readonly translationBaseSelector = 'jobManagement';
  public dialogFns: DialogFnsType = { alert, custom };

  constructor(
    private fb: FormBuilder,
    private jobManagamentFacade: JobManagementFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.manufacturersList = manufacturersList;
    this.countries = countriesList;
    this.initForm();
  }

  public initForm(){
    this.addNewMfrForm = this.fb.group({
      mfrName: ['', Validators.required],
      url: ['', Validators.required],
      ucc: [''],
      address: [''],
      postal: [''],
      city: [''],
      state: [''],
      country: [''],
      parentMfr: ['']
    })
  }

  public onAddNewMfrDialogClose(){
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`jobManagement.confirmation`),
        messageHtml: this.translocoService.translate(`jobManagement.confirmDialogMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`jobManagement.no`),
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`jobManagement.yes`),
            elementAttr: { class: 'modal-delete-button' },
            onClick: () => {
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();

    result.then((dialogResult: any) => {
      this.jobManagamentFacade.handleAddNewMfrDialog(!dialogResult);
    });
  }

}
