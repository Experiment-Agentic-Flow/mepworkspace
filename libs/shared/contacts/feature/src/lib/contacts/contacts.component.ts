import { Component, OnInit, ViewChild } from '@angular/core';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { ActivatedRoute, Router } from '@angular/router';
import { CanComponentDeactivate, ConfirmationDialog } from '@hcworkspace/shared/ui';
import { map, takeUntil, takeWhile, withLatestFrom } from 'rxjs/operators';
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
  user: string;
  hasContacts: boolean;
  isEdit = false;
  isFormChanged = false;
  isPanelOpen$: Observable<boolean>;
  isSpinnerVisible$: Observable<boolean>;
  navigateAway$: Subject<boolean> = new Subject<boolean>();
  selectedContact: Contact;
  private selectedRows = new BehaviorSubject<Contact[]>([]);
  hideCreateContactButton$ = new BehaviorSubject(false);
  allContacts: DataSource;
  isNewContact: boolean;
  contactViewModel: Contact;
  isCreateContactPopUpVisible: boolean;

  constructor(
    private gridConfig: ContactsConfig,
    private contactsFacade: ContactsFacade,
    private translocoService: TranslocoService,
    private router: Router,
    private route: ActivatedRoute,
    private confirmationDialog: ConfirmationDialog,
  ) {
    this.configureGridOptions();
    this.setToolbarItems();
   }

  ngOnInit(): void {
    this.isCreateContactPopUpVisible = false;
    this.isSpinnerVisible$ = this.contactsFacade.isBusy$;
    this.isPanelOpen$ = this.contactsFacade.isPanelOpen$;
    this.contactsFacade.alterActionContactStatus$.pipe(takeWhile(() => this.alive)).subscribe((submitContactStatus) => {
      if (submitContactStatus) {
        this.contactsPanel.reset();
      }
    });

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
    this.user = this.route.snapshot.data['user'];
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  //
  private configureGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.showColumnLines = false;
    this.gridOptions.showRowLines = true;
    this.gridOptions.showBorders = true;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
  }
  //
  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
    if(this.isCreateContactPopUpVisible) {
      this.editContact();
    } 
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
  onToolbarPreparing(event) {
    event.toolbarOptions.elementAttr = { id: 'contactsGridToolbar' };

    const { items } = event.toolbarOptions;

    items.unshift(
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedContact(this.selectedRows?.value[0]);
        },
      },
      {
        ...defaultEditToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.editContact();
        },
      },
      {
        ...defaultCreateToolbarItem,
        hideItem$: this.hideCreateContactButton$,
        disableItem$: of(false),
        id: 'sidePanelButton',
        text: this.translocoService.translate('contacts.sidePanelButton'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createContact();
        },
      }
    );
  }
  //
  deleteSelectedContact(contact: Contact) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.contactsFacade.deleteContact(contact.id);
        this.mepGrid?.dxGrid?.instance.deselectAll();
      }
    });
  }
  //
  onActionItemClicked(action: string) {
    switch (action) {
      case 'create': {
        this.createContact();
        break;
      }
      default: {
        break;
      }
    }
  }
  //
  createContact() {
    this.isNewContact = true;
    this.onOpenContactsPanel();
    this.contactsFacade.openPanel();
    this.isCreateContactPopUpVisible = true;
  }
  //
  editContact() {
    this.isNewContact = false;
    this.selectedRows.next(this.mepGrid.dxGrid.instance.getSelectedRowsData());
    this.selectedRows.asObservable().subscribe((row) => {
      this.contactViewModel = { ...row[0] };
    });
    this.selectedContact = this.contactViewModel;
    this.contactsFacade.openPanel();
    this.isCreateContactPopUpVisible = true;
  }
  
  calculateName(contact: Contact) {
    return [contact.firstName, contact.lastName].join(' ').trim();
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
    this.isCreateContactPopUpVisible = false;
  }

  onSaveContact(contact: Contact) {
    this.contactsFacade.saveContact(contact);
    this.isCreateContactPopUpVisible = false;
  }

  onDeleteContact(contactId: string) {
    this.contactsFacade.deleteContact(contactId);
  }

  onFormContactChanged(formChanged: any) {
    this.isFormChanged = formChanged.isChangedForm;
    this.isEdit = formChanged.isEdit;
  }
}
