import { Component, OnInit } from "@angular/core";


@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: false
})
export class HomeComponent implements OnInit {
  title = 'Asset IQ Portal';

  constructor() { }

  ngOnInit(){
    console.log('HomeComponent initialized');
  }
}
