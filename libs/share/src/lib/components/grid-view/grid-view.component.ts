import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ContentChild,
  TemplateRef,
  ViewEncapsulation,
  HostListener,
  ElementRef,
  AfterViewInit
} from '@angular/core';
import {fromEvent} from 'rxjs';

@Component({
  selector: 'mep-grid-view',
  templateUrl: './grid-view.component.html',
  styleUrls: ['./grid-view.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class GridViewComponent implements OnInit, AfterViewInit {
  @Input() gridStyle: string = 'card' || 'tile';
  @Input() iconClass: string = '' // any trimble icon suffix i.e ticons-folder = folder
  @Input() items: any[];
  @Input() selectedItem: any;
  @Input() title: string;
  @Input() displayName: string;
  @Output() selectedItemChanged = new EventEmitter();
  @ContentChild('itemIcon',{static: false}) iconTemplateRef: TemplateRef<any>; // look for a custom icon element provided by <ng-Template #itemIcon></ng-template>

  constructor(private elementRef : ElementRef) {
  }

  ngOnInit() {}

  itemSelected = (selectedItem: any) => {
    this.selectedItem = selectedItem;
    this.selectedItemChanged.emit(this.selectedItem);
  }
  //
  // @HostListener('document:click', ['$event'])
  // clickout(event) {
  //   if(!this.elementRef.nativeElement.contains(event.target)) {
  //     this.itemSelected(undefined);
  //   }
  // }

  get isCardView() {
    return this.gridStyle === 'card';
  }

  get isTileView() {
    return this.gridStyle === 'tile';
  }

  public ngAfterViewInit(): void {
    const navPane = document.querySelector('.nav-pane');
    fromEvent(navPane, 'click')
      .subscribe(event =>  {
        // @ts-ignore
        const hasClickedOnItem = event.target.className.includes('item-text item-text-card');
        if (!hasClickedOnItem) {
          this.itemSelected(undefined);
        }
      });
  }
}
