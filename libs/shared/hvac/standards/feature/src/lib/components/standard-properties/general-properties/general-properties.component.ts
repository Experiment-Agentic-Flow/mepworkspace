import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { delay, takeUntil, withLatestFrom } from 'rxjs/operators';
import { Metal } from '@hcworkspace/shared/hvac/standards/model';

@Component({
  selector: 'hvac-standards-general-properties',
  templateUrl: './general-properties.component.html',
  styleUrls: ['./general-properties.component.scss'],
})
export class GeneralPropertiesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  isSpinnerVisible = false;
  materials: Metal[] = null;
  selectedMaterial: string = null;
  selectedStandardId: string = null;

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
  ) {}

  ngOnInit(): void {
    this.hvacStandardsFacade.selectedStandardId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.metals$))
      .subscribe(([selectedStandardId, materials]) => {
        this.selectedStandardId = selectedStandardId;
        if (selectedStandardId) {
          // Show the spinner only if a standard is selected and the properties have to be loaded
          this.isSpinnerVisible = true;
        }
        //TODO - make call to get selected Standard's assigned Material
        // timeout added for mock purposes, remove when backend is implemented
        setTimeout(() => {
          if (selectedStandardId && materials) {
            this.isSpinnerVisible = false;
            // this.selectedMaterial = materials.find(m => m.metalId === 'GalvanizedSteel');
            this.selectedMaterial = 'GalvanizedSteel';

            if (materials?.length > 0 && this.materials !== materials) {
              this.materials = materials;
            }
          }
        }, 1500);
    });
  }

  onSelectClicked(event) {

  }

  onMaterialChanged(event) {

  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
