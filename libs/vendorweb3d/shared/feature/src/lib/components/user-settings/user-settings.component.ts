import { Component } from '@angular/core';

@Component({
  selector: 'mep-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrl: './user-settings.component.scss',
})
export class UserSettingsComponent {
  isVisible = false;
  userName = 'Sean Roanan';
  userEmail = 'Sean_Roanan@trimble.com';

  get userNameInitials(): string {
    return this.userName
      .split(' ')
      .map((name) => name[0])
      .join('');
  }

  toggle() {
    this.isVisible = !this.isVisible;
    console.log(this.isVisible);
  }

  logOut() {
    console.log('Log out triggered');
  }
}
