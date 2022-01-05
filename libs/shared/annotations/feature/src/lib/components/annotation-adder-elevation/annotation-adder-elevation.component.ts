import { Component, OnInit, ViewChild} from '@angular/core';
import { Validators, FormGroup, FormControl } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DxNumberBoxComponent } from 'devextreme-angular';
import {tap} from 'node_modules/rxjs/operators';
import { StateService } from '../../application-services/state.service';
import {debounceTime, distinctUntilChanged, takeUntil} from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-annotation-adder-elevation',
  templateUrl: './annotation-adder-elevation.component.html',
  styleUrls: ['./annotation-adder-elevation.component.scss'],
})
export class AnnotationAdderElevationComponent implements OnInit {
  @ViewChild('adderElevationInput') adderElevationInput: DxNumberBoxComponent;

  updateAdderElevationForm: FormGroup;
 // previousAdderElevationValue: number;
  updateAdderElevationValue: Subject<number> = new Subject();
  updateAdderElevationValue$ = this.updateAdderElevationValue.asObservable();
  adderOrElevationValue = 0;
  showAdderElevationForm: boolean;
  adderElevationMode = '';
  selectedAnnotationHasAdderOrElevation: string;
  sameValuesAoE:boolean;
  selectedAnnotationsAdderElevation: number[];
  hasDifferentAddersOrElevations = false;
  unsubscribe = new Subject();

  get adderElevationControl() {
    return this.updateAdderElevationForm.get('adderOrElevationValue');
  }

  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade) {
    this.stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((settings) => {
      this.adderElevationMode = settings.verticalLength;
    });

    this.updateAdderElevationForm = new FormGroup({
      adderOrElevationValue: new FormControl('adderOrElevationValue'),
    });

  }


  ngOnInit(): void {
    //Returns the selectedAnnotations Adders or Elevation values - Multiple Points Selection
    this.annotationsFacade.selectedAnnotationsAdderElevation$//.pipe(takeUntil(this.unsubscribe))
      .subscribe(selectedAddersOrElevations => {
        console.log('from the facade: ', selectedAddersOrElevations);

        if (!selectedAddersOrElevations.length) {
          return;
        }

        this.selectedAnnotationsAdderElevation = selectedAddersOrElevations;
        this.hasDifferentAddersOrElevations = new Set(selectedAddersOrElevations).size > 1;

        if (!this.hasDifferentAddersOrElevations) {
          //this.previousAdderElevationValue = selectedAddersOrElevations[0]
          this.adderElevationControl.setValue(selectedAddersOrElevations[0]);
        } else {
          this.adderElevationControl.setValue('');
        }
      });

    //Returns a string 'adder' or 'elevation' for the selected annotation
    this.annotationsFacade.selectedAnnotationHasAdderOrElevation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((adderOrElevation) => {
        this.selectedAnnotationHasAdderOrElevation = adderOrElevation
        switch(adderOrElevation){
          case 'adder':
            this.updateAdderElevationForm.get('adderOrElevationValue').setValidators(
                [Validators.required, Validators.min(0), Validators.max(9999)]
            );
            this.adderElevationInput.min = 0;
            break;
          case 'elevation':
            this.updateAdderElevationForm.get('adderOrElevationValue').setValidators(
                [Validators.required, Validators.min(-9999), Validators.max(9999)]
            );
            this.adderElevationInput.min = -9999;
            break;
        }
      }); //'adder', 'elevation' or null

    //Returns the selectedAnnotations Adders or Elevation values - Single Point Selection
    this.annotationsFacade.selectedAnnotationAdderElevationValue$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((adderElevationValue) => {
        // if(!this.selectedAnnotationsAdderElevation){
      //  this.previousAdderElevationValue = adderElevationValue;
        this.adderElevationControl.setValue(adderElevationValue);
        // }
      });

    //returns if the selected length annotation has points.
    this.annotationsFacade.selectedConnectedLineCircleAnnotation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedConnectedLineCircleAnnotation) => {
        this.showAdderElevationForm = !!selectedConnectedLineCircleAnnotation;
      });

    //Subscribes to the Updated adder or elevation value and does the update.
    this.updateAdderElevationValue$
      .pipe(takeUntil(this.unsubscribe), debounceTime(2000), distinctUntilChanged())
      .subscribe((selectedAdderElevationValue) => {
        let aOe = this.selectedAnnotationHasAdderOrElevation; //'adder', 'elevation' or null

        if (!aOe) {
          aOe = this.adderElevationMode.toLowerCase();
        }

        this.annotationsFacade.selectedAnnotationAdderElevationChanged(selectedAdderElevationValue, aOe);
        this.adderOrElevationValue = selectedAdderElevationValue;
      });

  }

  onChangeAdderElevation(event) {

    const value = event.element.querySelector(".dx-texteditor-input").value;

    //console.log('THIS SHOULD ONLY HAPPEN ON THE KEYUP EVENT', event);

    if (value !== undefined && this.updateAdderElevationForm.controls['adderOrElevationValue'].valid) {
      if (value < 0 && (this.selectedAnnotationHasAdderOrElevation === 'adder' ||
          (this.selectedAnnotationHasAdderOrElevation === null && this.adderElevationMode === 'Adder'))
      ) {
        return;
      }

      this.updateAdderElevationValue.next(event);
    }
  }

  get isAdderLabel(): boolean {
    if (this.selectedAnnotationHasAdderOrElevation) {
      return this.selectedAnnotationHasAdderOrElevation === 'adder';
    } else {
      return this.adderElevationMode === 'Adder';
    }
  }
}
