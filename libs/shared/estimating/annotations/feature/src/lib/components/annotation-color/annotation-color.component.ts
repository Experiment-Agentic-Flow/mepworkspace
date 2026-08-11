import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationPropertiesToUpdate } from '@hcworkspace/shared/estimating/annotations/model';
import { SelectedAnnotationsHelper } from '@hcworkspace/shared/estimating/annotations/util';
import { AlphaChannel } from 'ngx-color-picker';
import { Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, sampleTime, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-color',
  templateUrl: './annotation-color.component.html',
  styleUrls: ['./annotation-color.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationColorComponent implements OnInit, OnDestroy {
  @Input() annotationProperty:
    | 'baseFill'
    | 'baseStroke'
    | 'baseVertexStroke'
    | 'pointTextColor'
    | 'pointTextBackground';
  @Input() label = '';
  @Input() alphaChannel: AlphaChannel = 'disabled';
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

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private selectedAnnotationsHelper: SelectedAnnotationsHelper
  ) {}

  ngOnInit(): void {
    if (this.defaultColor) {
      this.annotationColor = this.defaultColor;
    }
    combineLatest([this.annotationsFacade.selectedAnnotationGroup$, this.annotationsFacade.selectedAnnotationIds$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([annotationsGroup, initialSelectedAnnotationIds]) => {
        this.groupId = annotationsGroup?.id;

        const { selectedAnnotations, selectedAnnotationIds } = this.selectedAnnotationsHelper.getSelectedAnnotations(
          annotationsGroup,
          initialSelectedAnnotationIds
        );

        this.selectedAnnotationIds = selectedAnnotationIds;

        const annotation = selectedAnnotations.find((a) => this.annotationProperty in a);
        const value = annotation?.[this.annotationProperty] as string;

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
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            [this.annotationProperty]: newColor,
          };
          return props;
        }),
        sampleTime(30),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((props) => {
        this.annotationColor = props[this.annotationProperty];

        this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId, (group) =>
          this.annotationsFacade.updateHelper.updateGroup_setProperties(group, props)
        );
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onColorPickerChanged(newColor: string) {
    this.colorChanged$.next(newColor);
  }
}
