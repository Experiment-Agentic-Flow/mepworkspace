import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { fromEvent} from 'rxjs';
import { debounceTime, pluck, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-item-catalog-description',
  templateUrl: './item-catalog-description.component.html',
  styleUrls: ['./item-catalog-description.component.scss'],
  standalone: false
})
export class ItemCatalogDescriptionComponent implements OnInit, AfterViewInit, OnDestroy {
  alive;
  @ViewChild('txtItemDescription') txtItemDescription: ElementRef;

  @Input() form: FormGroup;
  @Input() isFormSubmitted: boolean;
  @Input() isLineItemDescriptionUniqueError = false;


  @Output() itemDescriptionChanged: EventEmitter<string> = new EventEmitter<string>();
  constructor() {
    this.alive = true;
  }

  ngOnInit() {}

  public get description() {
    return this.form.get('description') || null;
  }

  public get catalogNumber() {
    return this.form.get('catalogNumber') || null;
  }

  handleItemDescriptionChanged($event){
    this.itemDescriptionChanged.emit($event.target.value);
  }

  public ngAfterViewInit(): void {
    //Listen to the keyup on the item description, and emit the value when the input is stable for 500ms
    fromEvent(this.txtItemDescription?.nativeElement, 'keyup').pipe(
      takeWhile(_ => this.alive),
      debounceTime(500),
      pluck('target','value')
    ).subscribe(itemDescription => this.itemDescriptionChanged.emit(itemDescription as string));
  }

  public ngOnDestroy(): void {
    this.alive = false;
  }
}
