
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit } from '@angular/core';
import { AppState, UserState } from '@hcworkspace/authenticate';
import { CustomerFacade, Customer, User, RestLicenseService } from '@hcworkspace/license';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs/internal/Observable';
import { CombinedUser } from './combinedUser.model';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  customerStateOjbect: Array<Customer>
  adminUsers: Array<User>;
  users: Array<User>;
  combinedUsers: Array<CombinedUser>;
  combineUser: CombinedUser;
  newUser: User;
  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  loaded$ = this.customerService.loaded$;
  authState: Observable<UserState>;
  isAuthorized = false;
  isAdmin = false;
  userVisible = false;
  userType: string;
  activeCustomer: Customer;
  updating = false;
  gridAdddRows = [];
  userCount: number = 0;
  constructor(private customerService: CustomerFacade, private store: Store<AppState>,
    private toastService: ToastService, private restLicenseService: RestLicenseService) {
    this.adminUsers = new Array<User>();
    this.users = new Array<User>();
    this.combinedUsers = new Array<CombinedUser>();

    const u: User = { uuid: '', firstName: '', lastName: '', email: '' };
    this.newUser = u;

    const c: Customer = { id: '', name: '', users: [], adminUsers: [] };
    this.activeCustomer = c;
  }

  ngOnInit() {
    this.store.select('auth').subscribe(data => {
      this.isAuthorized = data.token.roles.indexOf('xs-license-admin') > -1;
      this.isAdmin = data.token.roles.indexOf('xs-license-admin') > -1;
    });
    // this.selectedCustomer$.subscribe(element => {
    //   if (element) {
    //   const name = element.name;
    //   }
    //   });

    //so we don't overwrite
    this.customerService.loaded$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (loaded) {
        this.selectedCustomer$.subscribe(element => {
          if (element) {

            this.activeCustomer.id = element.id;
            this.activeCustomer.name = element.name;
            this.users = element.users;
            this.adminUsers = element.adminUsers;

            element.users.forEach(user => {
              const combUser: CombinedUser = { uuid: '', firstName: '', lastName: '', email: '', isAdmin: false }
              combUser.uuid = user.uuid;
              combUser.email = user.email;
              combUser.firstName = user.firstName;
              combUser.lastName = user.lastName;
              combUser.isAdmin = false;
              this.combinedUsers.push(combUser);

            });

            element.adminUsers.forEach(adminUser => {
              const combAdmin: CombinedUser = { uuid: '', firstName: '', lastName: '', email: '', isAdmin: false }
              combAdmin.uuid = adminUser.uuid;
              combAdmin.email = adminUser.email;
              combAdmin.firstName = adminUser.firstName;
              combAdmin.lastName = adminUser.lastName;
              combAdmin.isAdmin = true;
              this.combinedUsers.push(combAdmin);
            });

          }
        });
      }
    });

    this.userCount = this.combinedUsers.length;

  }



  onRowUpdating(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  onRowInserting(e) {
    //gather delete row id's in an array for use in checkForBatchUpdate
    // this.gridAdddRows.push(e.data.id);
    if (!this.updating) {
      this.updating = true;
    }
  }

  onInitNewRow(e) {

  }

  onRowRemoving(e) {
    //gather delete row id's in an array for use in checkForBatchUpdate
    // this.gridDeleteRows.push(e.data.id);
    if (!this.updating) {
      this.updating = true;
    }
  }

  checkForBatchUpdate(e) {

    const company = this.activeCustomer;//this.customerStateOjbect.find(x => x.id === this.activeCustomer.id);

    if (this.updating && !e.component.hasEditData()) {  // updates finished successfully
      this.updating = false;
      const startingLength = this.userCount;
      let i = 0;

      // new records
      for (i = startingLength; i < this.combinedUsers.length; i++) {

        this.newUser.uuid = this.combinedUsers[i].uuid;
        this.newUser.email = this.combinedUsers[i].email;
        this.newUser.firstName = this.combinedUsers[i].firstName;
        this.newUser.lastName = this.combinedUsers[i].lastName;

        this.customerService.addUserCustomer(this.newUser);
        // TO DO have to send in combined user intially

        if (!this.combinedUsers[i].isAdmin) {
          company.users.push(this.newUser)
        }
        else {
          company.adminUsers.push(this.newUser);
        }
      }

      // edited records / clean slate so we take care of deleted as well
      company.users = [];
      company.adminUsers = [];

      this.combinedUsers.forEach(cu => {
        cu.isAdmin ? company.adminUsers.push(cu) : company.users.push(cu);
      })

      return this.customerService.saveCustomer(company, this.activeCustomer.id);

    }
  }



}
