import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactsService } from './contacts.service';

@NgModule({
  imports: [
    CommonModule
  ],
  providers: [
    ContactsService
  ]
})
export class ContractManagementContactsDataAccessModule {}
