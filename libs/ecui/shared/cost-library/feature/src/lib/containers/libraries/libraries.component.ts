import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; 

@Component({
  selector: 'twineworkspace-libraries',
  templateUrl: './libraries.component.html',
  styleUrls: ['./libraries.component.scss'],
  host: { class: "h-100" }
})
export class LibrariesComponent implements OnInit {
  showLoader: boolean = false;

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.cdr.detectChanges();
    this.showLoader = true;
  }
}
