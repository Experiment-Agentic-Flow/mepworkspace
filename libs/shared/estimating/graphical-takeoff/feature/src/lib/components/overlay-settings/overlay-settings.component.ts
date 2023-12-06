import { Component, Input, Output, OnChanges, SimpleChanges, EventEmitter, OnDestroy } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";

@Component({
  selector: 'mep-overlay-settings',
  templateUrl: './overlay-settings.component.html',
  styleUrls: ['./overlay-settings.component.scss'],
})
export class OverlaySettingsComponent implements OnChanges, OnDestroy {
  readonly activeTransparencyDefault = 0;
  readonly overlayTransparencyDefault = 35; // equivalent to the default 0.65 opacity
  readonly activeColorDefault = '#A10000';
  readonly overlayColorDefault = '#012394';
  readonly disabledColor = '#CBCDD6';

  @Input() activeDrawingName: string;
  @Input() overlayDrawingName: string;

  @Input() activeDrawingColor: string;
  @Input() overlayDrawingColor: string;

  @Input() activeDrawingTransparency: number;
  @Input() overlayDrawingTransparency: number;

  @Output() changedOverlaySettings = new EventEmitter<{ isOverlayImage: boolean, color?: string, transparency?: number }>();

  activeImageToggle;
  overlayImageToggle;
  resetInProgress = false;
  showColorAndTransparency = false;

  entries: { transparency: number, color: string, isDisabled: boolean }[] = [
    { transparency: this.activeTransparencyDefault, color: this.activeColorDefault, isDisabled: false },
    { transparency: this.overlayTransparencyDefault, color: this.overlayColorDefault, isDisabled: false }
  ];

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

  unsubscribe$ = new Subject<void>();

  constructor(
    private canvasManager: CanvasManager,
    private stateService: StateService) {
      this.stateService.featureOverlaySettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((showColorAndTransparency: boolean) => {
        this.showColorAndTransparency = (showColorAndTransparency === true);
      });      
  }
  
  ngOnChanges(changes: SimpleChanges) {
    this.loadEntries();
  }

  loadEntries() {    
    this.entries[0].color = this.activeDrawingColor ?? this.activeColorDefault;
    this.entries[1].color = this.overlayDrawingColor ?? this.overlayColorDefault;

    this.entries[0].transparency = this.activeDrawingTransparency ?? this.activeTransparencyDefault;
    this.entries[1].transparency =  this.overlayDrawingTransparency ?? this.overlayTransparencyDefault;

    this.entries[0].isDisabled = false;
    this.entries[1].isDisabled = false;

  }

  // if we prefer to deal with opacity in the canvas...
  transparencyToOpacity(transparency: number): number {
    return transparency && transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1;
  }

  onToggleImage(event, index: number) {
    const isOverlayImage = index === 1;
    const hide = !!event.value;

    if (!this.resetInProgress){
      this.entries[index].isDisabled = hide;

      if (hide) {
        this.canvasManager.hideImage(isOverlayImage);
      } else {
        const opacity = this.transparencyToOpacity(this.entries[index].transparency);
        this.canvasManager.showImage(isOverlayImage, opacity);
      }

      if (isOverlayImage){
        this.overlayImageToggle = event.component;
      } else {
        this.activeImageToggle = event.component;
      }
    }
  }

  onTransparencyChange(event, index: number) {
    const isOverlayImage = index === 1;
    const value = event.target.value;
    const newTransparency = typeof value === "number" ? value : parseFloat(value);

    this.entries[index].transparency = newTransparency;
    const opacity = this.transparencyToOpacity(newTransparency);
    
    // update image immediately
    this.canvasManager.changeImageOpacity(isOverlayImage, opacity);

    // emit result so parent can save the change somewhere
    this.changedOverlaySettings.emit({isOverlayImage: isOverlayImage, transparency: newTransparency});
  }

  onColorPickerChanged(newColor: string, index: number) {
    const isOverlayImage = index === 1;

    this.entries[index].color = newColor;

    // update image immediately
    this.canvasManager.changeImageColor(isOverlayImage, newColor);

    // emit result so parent can save the change somewhere
    this.changedOverlaySettings.emit({isOverlayImage: isOverlayImage, color: newColor});
  }  

  resetSettings(){
    this.resetInProgress = true;
    this.activeImageToggle?.option('value', false);
    this.overlayImageToggle?.option('value', false);
    this.resetInProgress = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
