//import { CombinedUser } from './../../model/combinedUser.model';
import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit } from '@angular/core';
// import { AppState } from '@hcworkspace/authenticate';
import { CustomerFacade, Customer, User, RestLicenseService } from '@hcworkspace/license';
import { Store } from '@ngrx/store';
import { AuthState } from '@hcworkspace/authenticate';
//import { Observable } from 'rxjs/internal/Observable';
@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  combinedUsers: Array<User>;
  newUser: User;
  selectedCustomer$ = this.customerService.selectedCustomer$;
  loaded$ = this.customerService.loaded$;
  activeCustomer: Customer;
  updating = false;
  userCount = 0;
  isAdminEndUser;

  constructor(private customerService: CustomerFacade, private store: Store<{auth: AuthState}>,
    private toastService: ToastService, private restLicenseService: RestLicenseService) {

    this.combinedUsers = new Array<User>();
    const u: User = { uuid: null, firstName: null, lastName: null, email: null, isAdmin: false };
    this.newUser = u;
    const c: Customer = { id: null, name: null, users: [], adminUsers: [] };
    this.activeCustomer = c;
  }

  ngOnInit() {
    this.store.select('auth').subscribe(data => {
      this.isAdminEndUser = data.token.email;
    });

    this.customerService.loaded$.subscribe(loaded => {
      if (loaded) {
        this.selectedCustomer$.subscribe(element => {
          if (element) {

            this.activeCustomer.id = element.id;
            this.activeCustomer.name = element.name;

            //devnote: puts admin and nonadmin users into single list for grid datasource
            const userList$ = this.restLicenseService.getUsers(this.activeCustomer.id);
            userList$.subscribe(x => {
              x.forEach(y => {
                this.combinedUsers.push(y);
              });
            });
          }
        });
      };
      this.userCount = this.combinedUsers.length;
    });

  }

  // devnote: admin user who is logged in can't change themselves
  // other then delete currently
  onEditorPreparing(e) {
    if (e.parentType === "dataRow" && (e.dataField === "email"
      || e.dataField === "firstName" || e.dataField === "lastName" ||
      e.dataField === "isAdmin")) {
      e.editorOptions.disabled = e.row.data.email === this.isAdminEndUser;
    }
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

  onRowRemoving(e) {
    if (!this.updating) {
      this.updating = true;
    }
  }

  checkForBatchUpdate(e) {

    const customerToSave = this.activeCustomer;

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
          customerToSave.users.push(this.newUser)
        }
        else {
          customerToSave.adminUsers.push(this.newUser);
        }
      }

      // edited records / clean slate so we take care of deleted as well
      customerToSave.users = [];
      customerToSave.adminUsers = [];

      this.combinedUsers.forEach(cu => {
        cu.isAdmin ? customerToSave.adminUsers.push(cu) : customerToSave.users.push(cu);
      })

      this.customerService.saveCustomer(customerToSave, this.activeCustomer.id);
      this.toastService.success('Users Saved');
    }
  }

}
