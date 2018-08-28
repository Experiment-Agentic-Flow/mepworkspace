// import { Injectable } from '@angular/core';

// import { Store } from '@ngrx/store';

// import { UserState } from './user.reducer';
// import { userQuery } from './user.selectors';
// import { LoadUser } from './user.actions';

// @Injectable()
// export class UserFacade {
//   loaded$ = this.store.select(userQuery.getLoaded);
//   allUser$ = this.store.select(userQuery.getAllUser);
//   selectedUser$ = this.store.select(userQuery.getSelectedUser);

//   constructor(private store: Store<{ user: UserState }>) {}

//   loadAll() {
//     this.store.dispatch(new LoadUser());
//   }
// }
