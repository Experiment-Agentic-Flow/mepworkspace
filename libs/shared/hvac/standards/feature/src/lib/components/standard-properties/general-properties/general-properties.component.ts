import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { skip, takeUntil, withLatestFrom } from 'rxjs/operators';
import { Metal, Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';

@Component({
  selector: 'hvac-standards-general-properties',
  templateUrl: './general-properties.component.html',
  styleUrls: ['./general-properties.component.scss'],
})
export class GeneralPropertiesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  isSpinnerVisible = false;
  metals: Metal[] = null;
  standards: Standard[] = null;
  selectedMetal: string = null;
  selectedStandardId: string = null;

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
  ) { }

  ngOnInit(): void {
    this.hvacStandardsFacade.selectedStandardId$.pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedStandardId) => {
        this.selectedStandardId = selectedStandardId;
        if (selectedStandardId) {
          this.isSpinnerVisible = true;
        }
      });

    this.hvacStandardsFacade.standards$
      // skip is used to ensure data is up to date
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.metals$), skip(1))
        .subscribe(([standards, metals]) => {
        if (metals && standards) {
          this.isSpinnerVisible = false;
          this.selectedMetal = standards.find(s => s.standardId == this.selectedStandardId).metalId;

          if (standards?.length > 0 && this.standards !== standards) {
            this.standards = standards;
          }
          if (metals?.length > 0 && this.metals !== metals) {
            this.metals = metals;
          }
        }
      });
  }

  onMetalChanged(metalId) {
    const standard = this.standards.find(s => s.standardId == this.selectedStandardId);
    const metalName = this.metals.find(m => m.metalId == metalId).name;
    const updateStandardRequest: UpdateStandardRequest = { name: standard.name, metalId: metalId, metalName: metalName, pressureClasses: standard.pressureClasses };
    this.hvacStandardsFacade.editStandard(this.selectedStandardId, updateStandardRequest);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
