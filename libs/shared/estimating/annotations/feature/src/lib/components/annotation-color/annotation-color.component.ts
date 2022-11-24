import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationPropertiesToUpdate } from '@hcworkspace/shared/estimating/annotations/model';
import { combineLatest, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-color',
  templateUrl: './annotation-color.component.html',
  styleUrls: ['./annotation-color.component.scss'],
})
export class AnnotationColorComponent implements OnInit, OnDestroy {
  @Input() annotationProperty: 'baseFill' | 'baseStroke' | 'baseVertexStroke';
  @Input() label = '';

  colorPickerOpen = false;
  annotationColor = '#009AD9';
  newColor = '#009AD9';

  selectedAnnotationIds: string[];
  groupId: string;

  private readonly unsubscribe$ = new Subject();
  private readonly colorChanged$ = new Subject<string>();

  presetColors = [
    '#000',
    '#434343',
    '#666',
    '#999',
    '#b7b7b7',
    '#ccc',
    '#d9d9d9',
    '#efefef',
    '#f3f3f3',
    '#fff',
    '#980000',
    '#f00',
    '#f90',
    '#ff0',
    '#0f0',
    '#0ff',
    '#4a86e8',
    '#00f',
    '#90f',
    '#f0f',
  ];

  constructor(private annotationFacade: AnnotationsFacade) {}

  ngOnInit(): void {
    combineLatest([this.annotationFacade.selectedAnnotationGroup$, this.annotationFacade.selectedAnnotationIds$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([annotationGroup, selectedAnnotationIds]) => {
        this.groupId = annotationGroup?.id;
        this.selectedAnnotationIds = selectedAnnotationIds;
        const selectedAnnotations = annotationGroup?.annotations.filter((a) => selectedAnnotationIds.includes(a.id));

        if (selectedAnnotations && selectedAnnotations.length > 0) {
          const value = selectedAnnotations[0][this.annotationProperty] as string;

          if (value) {
            this.annotationColor = this.newColor = value;
          }
        }
      });

    this.colorChanged$
      .pipe(
        distinctUntilChanged(),
        filter((newColor) => newColor.toLowerCase() !== this.annotationColor.toLowerCase()),
        map((newColor) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            [this.annotationProperty]: newColor,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.colorPickerOpen = false;
        this.annotationFacade.updateAnnotationProperties(props);
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onColorPickerChanged(newColor: string) {
    this.newColor = newColor;
    this.colorChanged$.next(newColor);
  }
}
