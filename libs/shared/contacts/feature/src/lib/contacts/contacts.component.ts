import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';
import { CanComponentDeactivate, ConfirmationDialog } from '@hcworkspace/shared/ui';
import { takeWhile } from 'rxjs/operators';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ContactsConfig } from './configuration/contacts-config';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss'],
})
export class ContactsComponent implements OnInit, CanComponentDeactivate {
  
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  
  @ViewChild('contactsPanel') contactsPanel;


  gridOptions: MEPGridOptions;
  alive = true;
  contacts$: Observable<Contact[]>;
  toolbarItems = [];
  hasContacts: boolean;
  isEdit = false;
  isFormChanged = false;
  isPanelOpen$: Observable<boolean>;
  isSpinnerVisible$: Observable<boolean>;
  navigateAway$: Subject<boolean> = new Subject<boolean>();
  selectedContact: Contact;

  allContacts: DataSource;

  constructor(
    private gridConfig: ContactsConfig,
    private contactsFacade: ContactsFacade,
    private translocoService: TranslocoService,
    private router: Router,
    private confirmationDialog: ConfirmationDialog,
  ) {
    this.configureGridOptions();
    this.setToolbarItems();
   }

  ngOnInit(): void {
    // this.contacts$ = this.contactsFacade.contacts$;
    // this.isSpinnerVisible$ = this.contactsFacade.isBusy$;
    // this.isPanelOpen$ = this.contactsFacade.isPanelOpen$;
    // this.contactsFacade.alterActionContactStatus$.pipe(takeWhile(() => this.alive)).subscribe((submitContactStatus) => {
    //   if (submitContactStatus) {
    //     this.contactsPanel.reset();
    //   }
    // });

    //
    this.contactsFacade.contacts$
    .subscribe((contacts) => {
      this.hasContacts = contacts.length !== 0 ? true : false;
      this.allContacts =  new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: contacts,
        }),
      });
      this.gridOptions.dataSource = this.allContacts;
    })
    
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  //
  private configureGridOptions() {
    this.gridOptions = this.gridConfig.options;
    // this.gridOptions.scrolling.showScrollbar = 'onHover';
    // this.gridOptions.remoteOperations = false;
    // this.gridOptions.editing.mode = 'cell';
    // this.gridOptions.paging.pageSize = 100;
    // this.gridOptions.showColumnLines = false;
    // this.gridOptions.showRowLines = true;
    // this.gridOptions.showBorders = true;
    // this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.remoteOperations = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.toolbarOptions.visible = true;
    
  }
  //
  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCreateToolbarItem,
        id: 'sidePanelButton',
        disableItem$: of(false),
        text: this.translocoService.translate('contacts.sidePanelButton'),
      }),
    ] as MEPToolbarItem[];
  }
  //
  
  calculateName(contact: Contact) {
    return [contact.firstName, contact.lastName].join(' ').trim();
  }

  openContactPanelForEdit(event) {
    this.selectedContact = { ...event.data }; //need for detect changes when select again same row
    this.contactsFacade.openPanel();
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.isFormChanged) {
      this.contactsFacade.closePanel();
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.quitDialog().afterClosed$.subscribe((dialogResult: any) => {
      if (dialogResult) {
        this.contactsFacade.closePanel();
      }
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  private quitDialog() {
    return this.isEdit
      ? this.confirmationDialog.quitEditConfirmation()
      : this.confirmationDialog.quitCreateConfirmation();
  }

  onOpenContactsPanel() {
    this.selectedContact = {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    this.contactsFacade.openPanel();
  }

  onCloseContactsPanel() {
    this.contactsFacade.closePanel();
  }

  onSaveContact(contact: Contact) {
    this.contactsFacade.saveContact(contact);
  }

  onDeleteContact(contactId: string) {
    this.contactsFacade.deleteContact(contactId);
  }

  onFormContactChanged(formChanged: any) {
    this.isFormChanged = formChanged.isChangedForm;
    this.isEdit = formChanged.isEdit;
  }
}
