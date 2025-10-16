import { Component } from '@angular/core';

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: false,
})
export class SidebarComponent {
  isMini = false;

  toggleSidebar() {
    this.isMini = !this.isMini;
  }
}
