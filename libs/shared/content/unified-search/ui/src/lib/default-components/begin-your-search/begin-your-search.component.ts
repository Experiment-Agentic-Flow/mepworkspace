import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-begin-your-search',
  templateUrl: './begin-your-search.component.html',
  styleUrls: ['./begin-your-search.component.scss'],
})
export class BeginYourSearchComponent implements OnInit {
  @Input() title: string;
  @Input() message: string;
  @Input() imagePath: string; 

  constructor() {}

  ngOnInit() {}
}
