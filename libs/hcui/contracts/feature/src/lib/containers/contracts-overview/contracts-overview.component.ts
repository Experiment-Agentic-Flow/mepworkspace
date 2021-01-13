import { Component, OnInit } from '@angular/core';
import { Contract, ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { locale } from 'devextreme/localization';
import * as moment from 'moment';

@Component({
  selector: 'mep-contracts-overview',
  templateUrl: './contracts-overview.component.html',
  styleUrls: ['./contracts-overview.component.scss']
})
export class ContractsOverviewComponent implements OnInit {
  contracts$: Observable<Contract[]>;
  localizationLanguage = 'en-US';

  dateFormatter = {
    formatter: date => {
      const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
      const value = new Intl.DateTimeFormat(this.localizationLanguage, options).format(date);
      return value;
    },
    parser: value => {
      const date: moment.Moment = moment(value, 's', this.localizationLanguage, true);
      return date.isValid() ? date.toDate() : '';
    }
  };

  constructor(private contractsFacade: ContractsFacade, private translocoService: TranslocoService) {
    this.contracts$ = this.contractsFacade.contracts$;

    this.localizationLanguage = this.translocoService.getActiveLang();
    locale(this.localizationLanguage);
  }

  ngOnInit() {}
}
