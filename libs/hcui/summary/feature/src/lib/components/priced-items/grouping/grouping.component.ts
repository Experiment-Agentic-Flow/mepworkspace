import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, Subscription } from 'rxjs';
import { map, tap, distinctUntilChanged } from 'rxjs/operators';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

interface Column {
  name: string,
  dataField: string
}

interface SelectModel {
  selectedColumn: Column,
  availableColumns: Column[]
}

@Component({
  selector: 'mep-grouping',
  templateUrl: './grouping.component.html',
  styleUrls: ['./grouping.component.scss']
})

export class GroupingComponent implements OnInit, OnDestroy, OnChanges {
  @Input() availableColumns: { name: string, dataField: string }[];
  @Input() selectedColumns: string[] = [];
  @Output() selectedColumnsChange: EventEmitter<string[]> = new EventEmitter<string[]>();

  availableColumns$ = new BehaviorSubject<Column[]>([]);
  selectedColumns$ = new BehaviorSubject<Column[]>([]);
  models$: Observable<SelectModel[]>;
  quoteDataField = 'sendQuoteModelSubject';

  selectedColumnsSubscription: Subscription;

  constructor() {

    this.models$ = combineLatest([this.availableColumns$, this.selectedColumns$]).pipe(
      map(([available, selected]) => {
        let quoteSelected = false;
        selected = selected.length === available.length ? selected : [...selected, undefined];

        return selected.map((col, i) => {
          const taken = selected.slice(0, i);
          if (col) {
            if (col.dataField === this.quoteDataField) {
              // available.filter(x => x.name === 'Quote')
              quoteSelected = true;
            }
            else { quoteSelected = false; }
          }
          //if I group by anything other than quote, it has to come out of the list
          //if I group by quote, no further grouping allowed
          let availCols = available;
          if (!selected[0]) {
            availCols = available.filter(c => !taken.includes(c));
          }
          else if (!quoteSelected) {
            availCols = available.filter(c => !taken.includes(c));
            const quoteIndex = availCols.findIndex(x => x.dataField === this.quoteDataField);
            availCols.splice(quoteIndex, 1);
          }
          return { selectedColumn: col, availableColumns: availCols }
        })
      })
    );
    this.selectedColumnsSubscription = this.selectedColumns$.pipe(
      map(columns => columns.map(c => c.dataField)),
      distinctUntilChanged(this.isArrayContentEqual),
      tap(selectedDataFields => this.selectedColumns = selectedDataFields)
    ).subscribe(this.selectedColumnsChange);
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    if (this.selectedColumnsSubscription) {
      this.selectedColumnsSubscription.unsubscribe();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['availableColumns']) {
      const change = changes['availableColumns'];
      this.availableColumns$.next(change.currentValue);

      if (!change.isFirstChange) { this.selectedColumns$.next([]); }
    }

    if (changes['selectedColumns']) {
      const newValue: string[] = changes['selectedColumns'].currentValue;
      const currentSelection = newValue
        .map(selected => this.availableColumns.find(available => available.dataField === selected))
        .filter(col => !!col);
      this.selectedColumns$.next(currentSelection);
    }
  }

  valueChange(index: number, newColumn: Column) {
    const selected = this.selectedColumns$.getValue();

    if (selected[index] !== newColumn) {
      selected[index] = newColumn;
      this.selectedColumns$.next(selected.slice(0, index + 1));
    }
  }

  clearAll() {
    this.selectedColumns$.next([]);
  }

  clearOne(index: number) {
    const currentSelection = this.selectedColumns$.getValue();
    this.selectedColumns$.next(currentSelection.filter(c => c !== currentSelection[index]));
  }

  private isArrayContentEqual(a: any[], b: any[]) {
    if (a.length !== b.length) { return false; }
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) { return false; }
    }
    return true;
  }
}
export function ngSelectValue(fixture: ComponentFixture<any>, selector: string, value: string) {
  const select: HTMLSelectElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  select.value = value;
  select.dispatchEvent(new Event('change'));
  fixture.detectChanges();
}
export function clickButton(fixture: ComponentFixture<any>, selector: string) {
  const button: HTMLButtonElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  button.click();
  fixture.detectChanges(); 
}
