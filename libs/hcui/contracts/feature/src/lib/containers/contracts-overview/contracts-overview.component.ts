import { Component, OnInit } from '@angular/core';
import { Contract, ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { parse, toDate, isValid } from 'date-fns'

type dateFnsType = { isValid: Function, parse: Function, toDate: Function };
@Component({
  selector: 'mep-contracts-overview',
  templateUrl: './contracts-overview.component.html',
  styleUrls: ['./contracts-overview.component.scss']
})
export class ContractsOverviewComponent {
}
