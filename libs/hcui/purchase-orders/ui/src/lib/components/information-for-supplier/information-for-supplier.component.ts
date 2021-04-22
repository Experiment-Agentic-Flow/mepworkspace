import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Observable } from 'rxjs';
import { locale } from 'devextreme/localization';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-information-for-supplier',
  templateUrl: './information-for-supplier.component.html',
  styleUrls: ['./information-for-supplier.component.scss'],
})
export class InformationForSupplierComponent implements OnInit {
  @Input() form: FormGroup;
  @Input() sites: Site[];
  @Input() contacts$: Observable<Contact[]>;
  @Input() selectedContact: Contact;
  @Input() selectedSite: Site;


  constructor(private translocoService: TranslocoService) {}

  ngOnInit(): void {
    locale(this.translocoService.getActiveLang());
  }

  onSelectedContactChange(event: Contact) {
    this.form.get('contact').setValue(event);
  }

  onSelectedSiteChange(event: Site) {
    this.form.get('site').setValue(event);
  }
}
