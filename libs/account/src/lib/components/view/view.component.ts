import { CombinedUser } from './../../model/combinedUser.model';
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit } from '@angular/core';
import { AppState, UserState } from '@hcworkspace/authenticate';
import { CustomerFacade, Customer, User, RestLicenseService } from '@hcworkspace/license';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs/internal/Observable';
@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  adminUsers: Array<User>;
  users: Array<User>;
  combinedUsers: Array<CombinedUser>;
  newUser: User;
  customers$ = this.customerService.allCustomer$;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  loaded$ = this.customerService.loaded$;
  authState: Observable<UserState>;
  isAuthorized = false;
  isAdmin = false;
  activeCustomer: Customer;
  updating = false;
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

    //so we don't overwrite
    this.customerService.loaded$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (loaded) {
        this.selectedCustomer$.subscribe(element => {
          if (element) {

            this.activeCustomer.id = element.id;
            this.activeCustomer.name = element.name;
            this.users = element.users;
             
            // TO DO: fix this as it was removing the singed in user
            // admin end user can't change themselves
            //this.eliminateSigendInAdmin(element);
            this.adminUsers = element.adminUsers;
            
            // merge the Customer object's users and adminusers to single list
            this.retrieveUsersForSingleList(element);
            this.retrieveAdminUsersForSingleList(element);

          }
        });
      }
    });

    this.userCount = this.combinedUsers.length;

  }

  private retrieveAdminUsersForSingleList(element: Customer) {
    element.adminUsers.forEach(adminUser => {
      const combAdmin: CombinedUser = { uuid: '', firstName: '', lastName: '', email: '', isAdmin: false };
      combAdmin.uuid = adminUser.uuid;
      combAdmin.email = adminUser.email;
      combAdmin.firstName = adminUser.firstName;
      combAdmin.lastName = adminUser.lastName;
      combAdmin.isAdmin = true;
      this.combinedUsers.push(combAdmin);
    });
  }

  private retrieveUsersForSingleList(element: Customer) {
    element.users.forEach(user => {
      const combUser: CombinedUser = { uuid: '', firstName: '', lastName: '', email: '', isAdmin: false };
      combUser.uuid = user.uuid;
      combUser.email = user.email;
      combUser.firstName = user.firstName;
      combUser.lastName = user.lastName;
      combUser.isAdmin = false;
      this.combinedUsers.push(combUser);
    });
  }

  private eliminateSigendInAdmin(element: Customer) {
    this.store.select('auth').subscribe(data2 => {
      if (data2) {
        element.adminUsers.forEach(function (item, index) {
          if (item.email === data2.token.email) {
            element.adminUsers.splice(index, 1);
          }
        });
      }
    });
  }

  onRowUpdating(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  onRowInserting(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  onInitNewRow(e) {

  }

  onRowRemoving(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  checkForBatchUpdate(e) {

    const company = this.activeCustomer;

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
