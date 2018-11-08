import { Component } from '@angular/core';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  hideMenu = false;

  onCurrentRouteChanged(route){
    console.log(route);
    this.hideMenu = route === '/takeoff' ? true : false;
  }

}
