import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel } from '@angular/forms';
import { CableFacade, InGroundProperties, InGroundPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { EVENT_SET_SHOULD_OVERRIDE_CD } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { Observable } from 'rxjs';

@Component({
    selector: 'mep-cable-depth-of-lay-ui',
    imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    templateUrl: './cable-depth-of-lay.ui.html',
    styleUrls: ['./cable-depth-of-lay.ui.scss']
})
export class CableDepthOfLayUi implements OnInit {
  static validationGroup = 'DepthOfLay';

  readonly depthOfLayInputName: string = 'depthOfLay';
  readonly cdInputName: string = 'cd';

  inGroudProperties$: Observable<InGroundProperties | undefined>;
  inGroudPropertiesOptions$: Observable<InGroundPropertiesOptions | undefined>;
  calculatedCd$: Observable<number | undefined>;

  overrideCd: number | null = null;

  isInputEnabledSignal: Signal<boolean>; 

  private isDepthOfLayValid: boolean;
  private isOverrideCdValid: boolean;
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly projectId: string;
  private readonly cableId: string;

  constructor(private cableFacade: CableFacade, private applyService: ApplyStateService) {
    this.inGroudProperties$ = cableFacade.inGroudProperties$;
    this.inGroudPropertiesOptions$ = cableFacade.fetchedInGroundPropertiesOptions$;
    this.calculatedCd$ = cableFacade.fetchedCalculatedCd$;
    this.isDepthOfLayValid = true;
    this.isOverrideCdValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    this.projectId = cableFacade.projectIdSignal();
    this.cableId = cableFacade.cableIdSignal();

    cableFacade.inGroudProperties$.pipe(takeUntilDestroyed()).subscribe(igp => this.overrideCd = igp?.overrideCd ?? null);
  }

  ngOnInit() {
    const depthOfLayWithOptions = this.cableFacade.depthOfLayWithOptionsSignal();

    if(depthOfLayWithOptions.options?.available){

      const isValid = this.checkIfDepthOfLayValid(depthOfLayWithOptions.value, depthOfLayWithOptions.options);

      this.cableFacade.updateDetailsValidationErrors(
        isValid,
        CableDepthOfLayUi.validationGroup,
        this.depthOfLayInputName
      );
    }

    const overrideCdWithOptions = this.cableFacade.overrideCdWithOptionsSignal();

    if(overrideCdWithOptions.options && (overrideCdWithOptions.elected != null)){

      const isValid = this.checkIfCdValid(
        overrideCdWithOptions.value, 
        overrideCdWithOptions.options, 
        overrideCdWithOptions.elected
      );

      this.cableFacade.updateDetailsValidationErrors(
        isValid,
        CableDepthOfLayUi.validationGroup,
        this.cdInputName
      );
    }
  }

  checkIfDepthOfLayValid(dol: number | null, opts: NumberOptions): boolean {
    this.isDepthOfLayValid = isNumberValid(dol, opts);
    return this.isDepthOfLayValid;
  }

  onDepthOfLayEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfDepthOfLayValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableDepthOfLayUi.validationGroup,
      model.name
    );
  }

  onDepthOfLayEditComplete(depthOfLay: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkIfDepthOfLayValid(depthOfLay, opts);

    if(this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }
 
    if ((depthOfLay !== null) && isValid) {
      this.cableFacade.depthOfLayUpdated(depthOfLay);
    }
  }

  checkIfCdValid(cd: number | null, cdOpts: NumberOptions, shouldOverrideCd: boolean): boolean {
    
    this.isOverrideCdValid = shouldOverrideCd ? isNumberValid(cd, cdOpts) : true;
    return this.isOverrideCdValid;
  }

  onOverrideCdEditing(model: NgModel, opts: NumberOptions, shouldOverrideCd: boolean): void {
 
    const isValid = this.checkIfCdValid(model.value, opts, shouldOverrideCd);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableDepthOfLayUi.validationGroup,
      model.name
    );
  }

  onOverrideCdEditComplete(overrideCd: number | null, opts: NumberOptions, shouldOverrideCd: boolean): void {
 
    const isValid = this.checkIfCdValid(overrideCd, opts, shouldOverrideCd);
 
    if ((overrideCd !== null) && isValid) {
      this.cableFacade.overrideCdUpdated(overrideCd);
    }
  }

  onUpdateShouldOverrideCd(shouldOverrideCd: boolean) {
    this.cableFacade.updateShouldOverrideCd(shouldOverrideCd);

    if (!shouldOverrideCd) {
      this.cableFacade.updateDetailsValidationErrors(true, CableDepthOfLayUi.validationGroup, this.cdInputName);
    }
    this.aptrinsicService.aptrinsicTrack(EVENT_SET_SHOULD_OVERRIDE_CD, { 
      projectId: this.projectId, 
      cableId: this.cableId,
      shouldOverrideCd: shouldOverrideCd });
  }
}