import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-favorite-list-modal',
  templateUrl: './favorite-list-modal.component.html',
  styleUrls: ['./favorite-list-modal.component.scss']
})
export class FavoriteListModalComponent implements OnInit {
  @Input() formData: any;
  @Input() industryList: [];
  @Input() contentLanguages: [];

  showLanguageSelection;
  
  constructor() { }

  ngOnInit(): void {
    this.showLanguageSelection = !!this.formData.language;
  }

}
