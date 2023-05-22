import { Component, OnInit } from '@angular/core';
import { SupplyEntity, SupplyFacade, ViewSupply, initializeSupply, updateSupply} from '@hcworkspace/electricaldomain/supply/data-access';
import { Observable, of, Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { accessTokenConstant, NumberOptions, Phase, SelectionOptions, SystemEarthing, PhaseConductorSizingMode, VoltageDropSettingsOptions, VoltageDropMode } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isThreePhase } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-supply',
  templateUrl: './supply.component.html',
  styleUrls: ['./supply.component.scss'],
})
export class SupplyComponent implements OnInit {
  
  
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>, route: ActivatedRoute) {
    this.supplies = [];
    this.supply = {};
    this.supplyEntity = {};
    this.phaseOptions = {} as SelectionOptions<Phase>;
    this.frequencyOptions = {} as SelectionOptions<number>;
    this.isLoaded$ = of(false);
    this.isRefreshed$ = of(false);
    this.systemEarthingOptions = {} as SelectionOptions<SystemEarthing>;
    this.supplyId = route.snapshot.paramMap.get('supplyId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    let accessToken = route.snapshot.paramMap.get(accessTokenConstant) ?? '';
    localStorage.setItem(accessTokenConstant, accessToken );

    // Proprieties used for Validation
    this.isValidPhase = true;
    this.isValidFrequency = true;
    this.isValid3pVoltage = true;
    this.isValid1pVoltage = true;
    this.isValidPhaseConductorSizingMode = true;
    this.isValidSystemEarthing = true;
    this.isValidVoltageDropLimit = true;
  }

  supplies: SupplyEntity[];
  selectedSupply: SupplyEntity | undefined;
  acquiredSupply: SupplyEntity | undefined;
  private ngUnSubscribe = new Subject();
  public readonly supplyId: string;
  public readonly projectId: string;

  supply: ViewSupply;
  supplyEntity: SupplyEntity;
  phaseOptions: SelectionOptions<Phase> | undefined;
  frequencyOptions: SelectionOptions<number> | undefined;
  isLoaded$: Observable<boolean>;
  isRefreshed$: Observable<boolean>;
  systemEarthingOptions: SelectionOptions<SystemEarthing> | undefined;
  nominalThreePhaseVoltageOptions: NumberOptions | undefined;
  nominalSinglePhaseVoltageOptions: NumberOptions | undefined;
  phaseConductorSizingModeOptions: SelectionOptions<PhaseConductorSizingMode> | undefined;
  voltageDropSettingsOptions: VoltageDropSettingsOptions | undefined;

  // Proprieties used for Validation
  isValidPhase: boolean;
  isValidFrequency: boolean;
  isValid3pVoltage: boolean;
  isValid1pVoltage: boolean;
  isValidPhaseConductorSizingMode: boolean;
  isValidSystemEarthing: boolean;
  isValidVoltageDropLimit : boolean;

  ngOnInit(): void {
    // this.supplyFacade.allSupply$.pipe().subscribe(supplies => {this.supplies = supplies;});
    this.isLoaded$ = this.supplyFacade.isLoaded$;
    this.isRefreshed$ = this.supplyFacade.isRefreshed$;
    // this.supplyFacade.selectedSupply$.pipe().subscribe(supply => {this.selectedSupply = supply;});
    console.log('InitializeSupply Params:' + 'ProjectId:', this.projectId + ' SupplyId:' + this.supplyId);
    this.initializeSupply( this.projectId, this.supplyId);
  }

  // selectSupply(id: string | number): void {
  //   this.store.dispatch(selectSupply({supplyId: id}));
  // }

  initializeSupply(prjId: string, supId: string): void {
    this.store.dispatch(initializeSupply({projectId: prjId, supplyId: supId}));
    this.supplyFacade.fetchedSupply$.pipe().subscribe((supply => {
      console.log('%cIn onFetchedSupply$.pipe()', 'background: black; color: LightGreen');
      if(supply !== null && supply !== undefined){
        this.supply = supply;
      }
    }));
    this.supplyFacade.isRefreshed$.pipe().subscribe(refreshed => this.isRefreshed(refreshed));
    this.supplyFacade.fetchedPhaseOptions$.pipe().subscribe(phaseOptions => {this.phaseOptions = phaseOptions});
    this.supplyFacade.fetchedFrequencyOptions$.pipe().subscribe(frqOpts => {this.frequencyOptions = frqOpts});
    this.supplyFacade.fetchedSystemEarthingOptions$.pipe().subscribe(sysEarth => {this.systemEarthingOptions = sysEarth});
    this.supplyFacade.fetchedNominalThreePhaseVoltageOptions$.pipe().subscribe(nominal3pVoltageOpts => {this.nominalThreePhaseVoltageOptions = nominal3pVoltageOpts});
    this.supplyFacade.fetchedNominalSinglePhaseVoltageOptions$.pipe().subscribe(nominal1pVoltageOpts => {this.nominalSinglePhaseVoltageOptions = nominal1pVoltageOpts});
    this.supplyFacade.fetchedPhaseConductorSizingModeOptions$.pipe().subscribe(phaseConductorSizingModeOpts => {this.phaseConductorSizingModeOptions = phaseConductorSizingModeOpts});
    this.supplyFacade.fetchedVoltageDropSettingOptions$.pipe().subscribe(voltageDropSettingsOpt => {this.voltageDropSettingsOptions = voltageDropSettingsOpt});
  }

  saveSupply(projectId: string, supplyId: string, supply: ViewSupply): void {
    
    //TODO: Remove VoltageDropSettings and NoInParallel. These are only added since these dont have corresponding UI at the moment.
    //supply.voltageDropSettings = { };
    supply.numberInParallel = 1;

    this.store.dispatch(updateSupply({projectId: projectId, supplyId: supplyId, viewSupply: supply}));
    console.log(supply);
  }

  isFormValid(): boolean {
    var isFormValid = this.isValidPhase && this.isValidFrequency && this.isValid1pVoltage && this.isValidPhaseConductorSizingMode && this.isValidSystemEarthing && this.isValidVoltageDropLimit;

    if(isThreePhase(this.supply.phase!)){
      isFormValid = isFormValid && this.isValid3pVoltage;
    }
    return isFormValid;
  }

  isRefreshed(refreshed: boolean): void {
    console.log('%cIn isRefreshed$.pipe()', 'background: black; color: LightGreen');
    //console.log("refreshed: " + refreshed);
    
    if(refreshed){
      // When the UI is refreshed (e.g. when the SupplyActions.updateSupplyOptions is called), then all the values in the UI are valid, 
      // this is the reason we force to the value "true" some of the boolean validation fields.
      this.isValid3pVoltage = true;
      this.isValid1pVoltage = true;
    }
  }
}