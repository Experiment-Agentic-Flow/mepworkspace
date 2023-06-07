import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'mep-maximum-zoom-level',
  templateUrl: './maximum-zoom-level.component.html',
  styleUrls: ['./maximum-zoom-level.component.scss'],
})
export class MaximumZoomLevelComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value: number;
  @Output() maximumZoomLevelChanged: EventEmitter<number> = new EventEmitter<number>();

  readonly defaultValue: number = 500;
  private readonly zoomSubject = new Subject<number>();

  constructor() {}

  formatZoom(value: number): string {
    return value + '%';
  }

  ngOnInit(): void {
    this.zoomSubject.pipe(debounceTime(500)).subscribe((zoomValue) => {
      this.maximumZoomLevelChanged.emit(zoomValue);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.value?.currentValue) {
      this.value = changes.value.currentValue * 100;
    } else {
      this.value = this.defaultValue;
    }
  }

  ngOnDestroy(): void {
    this.zoomSubject.unsubscribe();
  }

  onZoomChanged(event: { value: number }): void {
    const value: number = event.value / 100;
    this.zoomSubject.next(value);
  }
}
