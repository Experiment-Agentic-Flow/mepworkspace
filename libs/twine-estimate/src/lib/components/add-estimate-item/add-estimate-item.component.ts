import { Component, OnInit, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'hcworkspace-add-estimate-item',
  templateUrl: './add-estimate-item.component.html',
  styleUrls: ['./add-estimate-item.component.scss']
})
export class AddEstimateItemComponent implements OnInit {
  //Title - Mostly used for checking dynamic height
  @ViewChild('addEstimateItemTitle', { static: false }) addEstimateItemTitle: ElementRef;
  @ViewChild('dropDownFilter', { static: false }) dropDownFilter: ElementRef;
  @ViewChild('takeOffTitle', { static: false }) takeOffTitle: ElementRef;
  @ViewChild('attributesTitle', { static: false }) attributesTitle: ElementRef;
  @ViewChild('btnAddCancel', { static: false }) btnAddCancel: ElementRef;

  @Output() cancelClicked = new EventEmitter();
  @Output() okClicked = new EventEmitter();

  costLibraries: any[] = [{
    id: '1',
    name: 'Sample Cost Library'
  },
  {
    id: '2',
    name: 'Cost Library [1]'
  },
  {
    id: '3',
    name: 'Cost Library [2]'
  },
  {
    id: '4',
    name: 'Cost Library [3]'
  }]

  wbsHierarchies: any[] = [{
    id: '1',
    name: 'WorkBreakdown Structure [1]'
  }, {
    id: '2',
    name: 'WorkBreakdown Structure [2]'
  }, {
    id: '3',
    name: 'WorkBreakdown Structure [3]'
  }, {
    id: '4',
    name: 'WorkBreakdown Structure [4]'
  }]

  constructor() { }

  ngOnInit() {
  }

  get addEstimateItemTitleHeight(): number {

    if (this.addEstimateItemTitle && this.dropDownFilter) {
      const addEstimateItemTitle = (this.addEstimateItemTitle.nativeElement as HTMLElement);
      const dropDownFilter = (this.dropDownFilter.nativeElement as HTMLElement);

      if (addEstimateItemTitle && dropDownFilter) {
        return addEstimateItemTitle.clientHeight + dropDownFilter.clientHeight;
      }
    }
    return 0;
  }

  get takeOffTitleHeight(): number {
    if (this.takeOffTitle) {
      const takeOffTitle = (this.takeOffTitle.nativeElement as HTMLElement);

      if (takeOffTitle) {
        return takeOffTitle.clientHeight;
      }
    }
    return 0;
  }

  get attributesTitleHeight(): number {
    if (this.attributesTitle && this.btnAddCancel) {
      const attributesTitle = (this.attributesTitle.nativeElement as HTMLElement);
      const btnAddCancel = (this.btnAddCancel.nativeElement as HTMLElement);

      if (attributesTitle && btnAddCancel) {
        return attributesTitle.clientHeight + btnAddCancel.clientHeight;
      }
    }
    return 0;
  }

  onAddAttributes(){
    alert('Coming Soon....')
  }
}
