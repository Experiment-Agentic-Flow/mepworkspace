import { ToastService } from '@hcworkspace/toast';

import { CustomerFacade, Customer, User } from '@hcworkspace/license';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { UserView } from '../../model/user.model';


@Component({
  selector: 'mep-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss']
})
export class UserComponent implements OnInit {
  @Input() user: UserView;
  @Output() saved: EventEmitter<UserView> = new EventEmitter();
  custModel: Customer;
  modelUser: User;
  saveOptions: any = { text: 'Save', type: 'success', useSubmitBehavior: true };
  selectedCustomer$ = this.customerService.selectedCustomer$;
  constructor(private customerService: CustomerFacade, private toastService: ToastService) { }

  ngOnInit() {
    //this.modelUser = this.user;
  }

  onFormSubmit(e) {
    //this.customerService.saveUser(this.modelUser);
  }

}
