import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-filter-grouping-edit-toolbar',
  templateUrl: './filter-grouping-edit-toolbar.component.html',
  styleUrls: ['./filter-grouping-edit-toolbar.component.scss']
})
export class FilterGroupingEditToolbarComponent implements OnInit {

  @Input() showEdit: boolean;
  @Input() sidePanelOpen: boolean;
  @Output() editItemClicked = new EventEmitter(); 
  
  constructor() { }

  ngOnInit(): void {
  }

  onEditClicked(e){
    this.editItemClicked.emit();
  }

}
