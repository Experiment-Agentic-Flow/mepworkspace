import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss'],
})
export class WelcomeComponent implements OnInit {
  title = 'CraftTable';

  constructor() {}

  ngOnInit(): void {}
}
