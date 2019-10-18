import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TwineCommon } from '../utils/common/common';

@Component({
  selector: 'hcworkspace-libraries',
  templateUrl: './libraries.component.html',
  styleUrls: ['./libraries.component.scss'],
  host: { class: "h-100" }
})
export class LibrariesComponent implements OnInit {
  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.cdr.detectChanges();
  }

  onScroll() {
    TwineCommon.hideDropdownOnScroll();
  }
}
