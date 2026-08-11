import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { ContactsConfig } from './configuration/contacts-config';
import { ContactsPanelComponent } from '../contacts-panel/contacts-panel.component';

@Component({
  selector: 'mep-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['./contacts.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContactsComponent implements OnInit, CanComponentDeactivate, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('contactsPanel', { static: false }) contactsPanel: ContactsPanelComponent;

  isPanelOpen$: Observable<boolean>;
  isSpinnerVisible$: Observable<boolean>;
  navigateAway$: Subject<boolean> = new Subject<boolean>();
  hideCreateContactButton$ = new BehaviorSubject(false);

  gridOptions: MEPGridOptions;
  toolbarItems = [];
  hasContacts: boolean;
  isEdit = false;
  isFormChanged = false;
  selectedContact: Contact;
  currentSelectedContactIndex: number;
  allContacts: DataSource;
  isNewContact: boolean;
  contactViewModel: Contact;
  isCreateContactPopUpVisible: boolean;

  private selectedRows = new BehaviorSubject<Contact[]>([]);

  constructor(
    private gridConfig: ContactsConfig,
    private contactsFacade: ContactsFacade,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {
    this.configureGridOptions();
    this.setToolbarItems();
  }

  ngOnInit(): void {
    this.isCreateContactPopUpVisible = false;
    this.isSpinnerVisible$ = this.contactsFacade.isBusy$;
    this.isPanelOpen$ = this.contactsFacade.isPanelOpen$;

    this.contactsFacade.alterActionContactStatus$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((submitContactStatus) => {
        if (submitContactStatus && this.contactsPanel) {
          this.contactsPanel.reset();
        }
      });

    this.contactsFacade.contacts$.pipe(takeUntil(this.unsubscribe$)).subscribe((contacts) => {
      this.hasContacts = contacts.length !== 0 ? true : false;
      this.allContacts = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: contacts,
        }),
      });
      this.gridOptions.dataSource = this.allContacts;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
    if (this.isCreateContactPopUpVisible) {
      this.editContact();
    }
  }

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

  deleteSelectedContact(contact: Contact) {
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.contactsFacade.deleteContact(contact.id);
        this.mepGrid?.dxGrid?.instance.deselectAll();
      }
    });
  }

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

  createContact() {
    this.isNewContact = true;
    this.onOpenContactsPanel();
    this.contactsFacade.openPanel();
    this.isCreateContactPopUpVisible = true;
  }

  editContact() {
    this.isNewContact = false;
    this.selectedRows.next(this.mepGrid.dxGrid.instance.getSelectedRowsData());
    this.selectedRows
      .asObservable()
      .pipe(filter((row) => row?.length > 0))
      .subscribe((row) => {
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
    this.currentSelectedContactIndex = this.mepGrid.dxGrid.instance.getRowIndexByKey(
      this.mepGrid.dxGrid.instance.getSelectedRowKeys()[0]
    );
  }

  onKeepEditing() {
    this.mepGrid.dxGrid.instance.selectRowsByIndexes([this.currentSelectedContactIndex]);
  }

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
    this.gridOptions.toolbarOptions.elementAttr = { id: 'contactsGridToolbar' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteContact',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedContact(this.selectedRows?.value[0]);
        },
      },
      {
        ...defaultEditToolbarItem,
        id: 'editContact',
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
      },
    ];

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  private quitDialog() {
    return this.isEdit ? this.dialogService.quitEditingConfirmation() : this.dialogService.quitCreatingConfirmation();
  }
}
