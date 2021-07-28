import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';

@Component({
  selector: 'mep-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.scss']
})
export class CreateEstimateComponent implements OnInit {

  @Input() isPopUpVisible: boolean;
  @Output() onClosePopUp: EventEmitter<boolean> = new EventEmitter();

  estimateForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) { }

  ngOnInit(): void {
    this.isPopUpVisible = false;
    this.estimateForm = this.formBuilder.group({
      id: [],
      estimateName: [],
      estimateId: [],
      status: [],
      submitDate: []
    });

    this.statuses = Object.entries(
      this.translocoService.translateObject('estimates.statuses')
    ).map(([key, value]) => ({
      type: key,
      name: value,
    }));
    this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];

    locale(this.translocoService.getActiveLang());
  }

  closePopUp() {
    this.onClosePopUp.emit(false);
  }

}
