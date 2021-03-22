import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Observable} from 'rxjs';

@Component({
  selector: 'mep-information-for-supplier',
  templateUrl: './information-for-supplier.component.html',
  styleUrls: ['./information-for-supplier.component.scss'],
})
export class InformationForSupplierComponent implements OnInit {
  @Input() form: FormGroup;
  @Input() sites: Site[];
  @Input() contacts$: Observable<Contact[]>;

  //now: Date = new Date();
  constructor() {}

  ngOnInit(): void {}
}
