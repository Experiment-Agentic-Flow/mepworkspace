import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'mep-maximum-zoom-level',
  templateUrl: './maximum-zoom-level.component.html',
  styleUrls: ['./maximum-zoom-level.component.scss'],
})
export class MaximumZoomLevelComponent implements OnInit, OnDestroy {
  @Input() value: number = 500;
  @Output() maximumZoomLevelChanged: EventEmitter<number> = new EventEmitter<number>();

  private readonly zoomSubject = new Subject<number>();

  constructor() {}

  formatZoom(value: number): string {
    return value * 100 + '%';
  }

  ngOnInit(): void {
    this.zoomSubject.pipe(debounceTime(500)).subscribe((zoomValue) => {
      this.maximumZoomLevelChanged.emit(zoomValue);
    });
  }

  ngOnDestroy(): void {
    this.zoomSubject.unsubscribe();
  }

  onZoomChanged(value: number): void {
    this.zoomSubject.next(value);
  }
}
