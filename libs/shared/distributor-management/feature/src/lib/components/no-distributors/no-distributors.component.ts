import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-no-distributors',
  templateUrl: './no-distributors.component.html',
  styleUrls: ['./no-distributors.component.scss'],
})
export class NoDistributorsComponent implements OnInit {
  @Input() title: string;
  @Input() message: string;

  constructor() {}

  ngOnInit(): void {}
}
