import { Component, OnInit} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { CanComponentDeactivate } from '../guards/contacts-feature-can-deactivate.guard';

@Component({
  selector: 'mep-contact-popup',
  templateUrl: './contact-popup.component.html',
  styleUrls: ['./contact-popup.component.scss']
})
export class ContactPopupComponent implements OnInit,CanComponentDeactivate {
  safeForDeactivate = true;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {

  }

  canDeactivate(): Promise<boolean> | boolean {
    if (this.safeForDeactivate === true) {
      return true;
    } else {
      const result = custom({
        title: this.translocoService.translate('contacts.discardChanges'),
        messageHtml: this.translocoService.translate('contacts.discardChangesWarningMessage'),
        buttons: [
          {
            text: this.translocoService.translate('contacts.cancel'),
            onClick: e => {
              return false;
            }
          },
          {
            text: this.translocoService.translate('contacts.discard'),
            elementAttr: { class: 'modal-blue-button' },
            onClick: e => {
              return true;
            }
          }
        ],
        showTitle: true
      }).show();

      return result.then((dialogResult: any) => {
        if (dialogResult) {
          return true;
        }
      });
    }
  }

  onTheFlyContactCreated(event){
    this.closePopup();
  }

  onTheFlyContactCancelled(event){
    this.closePopup();
  }

  onContactDetailsChanged(event){
    const contactDetailsChanged = event;
    this.safeForDeactivate = !contactDetailsChanged;
  }

  closePopup(){
    this.router.navigate([{ outlets: { 'create-contact-popup': null } }],{ relativeTo: this.activatedRoute.parent });
  }

}
