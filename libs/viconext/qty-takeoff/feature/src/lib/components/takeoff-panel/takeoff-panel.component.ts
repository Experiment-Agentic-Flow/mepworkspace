import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective } from '@angular/forms';
import { QuantityTakeoffItemDetailsFacade, QuantityTakeoffItemQuantitiesFacade, QuantityTakeoffPanelFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';

@Component({
  selector: 'mep-takeoff-panel',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
})
export class TakeoffPanelComponent implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelWidth: string = '382';
  @Input() title: string = '';

  @Output() takeoffComitted = new EventEmitter<void>();
  @Output() takeoffPanelClosed = new EventEmitter<void>();

  private unsubscribe$ = new Subject();
  isOpen: boolean;

  isPanelBusy$: Observable<boolean>
  takeoffPanelForm: FormGroup;
  description: string;
  isFormSubmitted = false;
  showTakeoffQuantitiesSection = false;
  isWindowItemType = false;
  windowItemType = "Window";
  pipeFittingItemType= "Pipe Fitting";

  constructor(formBuilder: FormBuilder, private quantityTakeoffPanelFacade: QuantityTakeoffPanelFacade, private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private itemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade) {
    this.takeoffPanelForm = formBuilder.group({});
  }

  ngOnInit(): void {
    this.toggleVisibilityOnOpenChange();
    this.quantityTakeoffPanelFacade.commitQuantityTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.quantityTakeoffPanelFacade.cancelQuantityTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelCancelled();
    });

    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$.pipe(takeUntil(this.unsubscribe$)).subscribe((itemType)=>{
      this.onItemTypeChange(itemType);
    });
  }

  onItemTypeChange(itemType){
    this.itemQuantitiesFacade.clearState();
    if(itemType){
      if(itemType === this.windowItemType || itemType === this.pipeFittingItemType){
        this.showTakeoffQuantitiesSection = true;
        this.isWindowItemType = itemType === this.windowItemType;
        return;
      }
    }
      this.showTakeoffQuantitiesSection = false;
  }

  onPanelCloseClick() {
    this.quantityTakeoffPanelFacade.quantityTakeoffPanelClosed();
    this.isOpen = false;
    this.isFormSubmitted = false;
    this.takeoffPanelClosed.emit();
  }

  onCancelButtonClick() {
    this.handlePanelCancelled();
    this.isFormSubmitted = false;
    this.takeoffPanelClosed.emit();
  }

  private handlePanelCancelled() {
   this.quantityTakeoffPanelFacade.quantityTakeoffPanelCancelled();
    this.isOpen = false;
  }

  private toggleVisibilityOnOpenChange() {
    this.quantityTakeoffPanelFacade.isQuantityTakeoffPanelOpen$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((isOpen) => {
        this.isOpen = isOpen;
      });
  }

  onFormSubmit() {
    this.isFormSubmitted = true;
    if (this.takeoffPanelForm.valid) {
      this.quantityTakeoffPanelFacade.quantityTakeoffPanelCommitted();
      this.takeoffComitted.emit();
      this.isFormSubmitted = false;
    }
  }

  ngOnDestroy() {
    this.quantityTakeoffPanelFacade.quantityTakeoffPanelDestroyed();
    this.unsubscribe$.next();
  }
}
