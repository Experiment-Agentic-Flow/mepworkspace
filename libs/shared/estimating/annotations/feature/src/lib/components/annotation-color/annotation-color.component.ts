import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CANVAS_OBJECT_GROUP_TYPE, CANVAS_OBJECT_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { combineLatest, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-color',
  templateUrl: './annotation-color.component.html',
  styleUrls: ['./annotation-color.component.scss'],
})
export class AnnotationColorComponent implements OnInit, OnDestroy {
  @Input() annotationProperty:
    | 'baseFill'
    | 'baseStroke'
    | 'baseVertexStroke'
    | 'pointTextColor'
    | 'pointTextBackground';
  @Input() label = '';
  @Input() alphaChannel = 'disabled';
  @Input() defaultColor: string;

  colorPickerOpen = false;
  annotationColor = '#009AD9';

  selectedAnnotationIds: string[];
  groupId: string;

  private readonly unsubscribe$ = new Subject<void>();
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

  constructor(private annotationsFacade: AnnotationsFacade) {}

  ngOnInit(): void {
    if (this.defaultColor) {
      this.annotationColor = this.defaultColor;
    }
    combineLatest([this.annotationsFacade.selectedAnnotationGroup$, this.annotationsFacade.selectedAnnotationIds$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([annotationsGroup, selectedAnnotationIds]) => {
        this.groupId = annotationsGroup?.id;
        this.selectedAnnotationIds = selectedAnnotationIds;

        let selectedAnnotation = annotationsGroup?.annotations.find((a) => selectedAnnotationIds.includes(a.id));

        // we have multi selection on canvas
        if (selectedAnnotationIds.length > 1) {
          if (
            selectedAnnotation &&
            selectedAnnotation.groupType === AnnotationGroupType.lineHighlighter &&
            selectedAnnotation.type === AnnotationType.circle
          ) {
            const lineId = selectedAnnotation.connectionIds.find((connection) => connection.attach === 'start')?.lineId;

            if (lineId) {
              selectedAnnotation = annotationsGroup?.annotations.find((a) => a.id === lineId);
            }
          }
        }

        const value = selectedAnnotation?.[this.annotationProperty] as string;

        if (value) {
          this.annotationColor = value;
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
        this.annotationColor = props[this.annotationProperty];
        this.colorPickerOpen = false;
        this.annotationsFacade.updateAnnotationProperties(props);
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onColorPickerChanged(newColor: string) {
    this.colorChanged$.next(newColor);
  }
}
