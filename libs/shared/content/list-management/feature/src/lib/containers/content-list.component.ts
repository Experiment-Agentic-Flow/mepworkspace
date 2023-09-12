import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-content-list-container',
  templateUrl: './content-list.component.html',
  styleUrls: ['./content-list.component.scss'],
})
export class ContentListComponent implements OnInit {
  @Input() categories: string[];

  ngOnInit() {}
}
