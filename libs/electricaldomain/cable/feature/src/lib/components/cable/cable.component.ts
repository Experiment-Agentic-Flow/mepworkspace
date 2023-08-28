
import { Component, OnInit, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { SelectionOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { CableEntity, ViewCable, CableTypeOptions, CableEuroClassificationOptions, InstallationMethodOptions, CableLengthOptions,
  InGroundPropertiesOptions, CableConfig, CableThermalPropertiesOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { getCableOptions, applyCableChanges } from "../../../../../data-access/src/lib/+state/cable.actions";
import { CableLengthComponent } from '../cable-length/cable-length.component';

@Component({
  selector: 'mep-cable',
  templateUrl: './cable.component.html',
  styleUrls: ['./cable.component.scss'],
})
export class CableComponent implements OnInit {
  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>, private route: ActivatedRoute) {
    this.isLoaded$ = of(false);
    this.projectId = "";
    this.cableId = "";

    this.cable = {};
    this.cableTypeOptions = {} as CableTypeOptions;
    this.cableEuroClassificationOptions = {} as CableEuroClassificationOptions;
    this.installationMethodOptions = {} as InstallationMethodOptions;
    this.cableLengthOptions = {} as CableLengthOptions;
    this.inGroundPropertiesOptions = {} as InGroundPropertiesOptions;
    this.cableThermalSettingsOptions = {} as CableThermalPropertiesOptions;
    this.calculatedCd = {} as number | undefined;
    this.calculatedCs = {} as number | undefined;
    this.calculatedCa = {} as number | undefined;
    this.configurationOptions = {} as SelectionOptions<CableConfig>;

    // Proprieties used for Validation
    this.isValidCableType = true;
    this.isValidDepthOfLay = true;
    this.isValidSoilThermalResistivity = true;
    this.isValidDistance = true;
    this.isValidTemperature = true;
  }

  isLoaded$: Observable<boolean>;
  projectId: string;
  cableId: string;

  cable: ViewCable;
  cableTypeOptions: CableTypeOptions | undefined;
  cableEuroClassificationOptions: CableEuroClassificationOptions | undefined;
  installationMethodOptions: InstallationMethodOptions | undefined;
  cableLengthOptions: CableLengthOptions | undefined;
  inGroundPropertiesOptions: InGroundPropertiesOptions | undefined;
  cableThermalSettingsOptions: CableThermalPropertiesOptions | undefined;
  calculatedCd: number | undefined;
  calculatedCs: number | undefined;
  calculatedCa: number | undefined;
  configurationOptions: SelectionOptions<CableConfig> | undefined;

  @ViewChild(CableLengthComponent) cableLengthComponent!: CableLengthComponent;
  
  // Proprieties used for Validation
  isValidCableType: boolean;
  isValidDepthOfLay: boolean;
  isValidSoilThermalResistivity: boolean;
  isValidDistance: boolean;
  isValidTemperature: boolean;

  ngOnInit(): void {
    // Do an async call to isFormValid() to ensure that Change Detection doesn't find any inconsistencies:
    Promise.resolve().then( () => { this.isFormValid(); });

    this.route.params.subscribe(routeParams => {
      this.isLoaded$ = this.cableFacade.isLoaded$;

      this.projectId = routeParams['projectId'];
      this.cableId = routeParams['cableId'];
      console.log('initializeCable Params:' + 'ProjectId: ' + this.projectId + ' CableId: ' + this.cableId);
      this.initializeCable(this.projectId, this.cableId);
    });
  }

  initializeCable(projectId: string, cableId: string): void {
    this.store.dispatch(getCableOptions({projectId: projectId, cableId: cableId}));

    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      console.log('%cIn onFetchedCable$.pipe()', 'background: black; color: LightGreen');

      if(cable !== null && cable !== undefined){
        this.cable = cable;
      }
    }));

    this.cableFacade.fetchedCableTypeOptions$.pipe().subscribe(cableTypeOpts => {
      //console.log('%cIn fetchedCableTypeOptions$.pipe()', 'background: black; color: LightGreen');

      this.cableTypeOptions = cableTypeOpts;
    });

    this.cableFacade.fetchedEuroClassificationOptions$.pipe().subscribe(cableEuroClassificationOpts => {
      //console.log('%cIn fetchedEuroClassificationOptions$.pipe()', 'background: black; color: LightGreen');

      this.cableEuroClassificationOptions = cableEuroClassificationOpts;
    });

    this.cableFacade.fetchedInstallationMethodOptions$.pipe().subscribe(installationMethodOpts => {
      //console.log('%cIn fetchedInstallationMethodOptions$.pipe()', 'background: black; color: LightGreen');
      
      this.installationMethodOptions = installationMethodOpts;
    });

    this.cableFacade.fetchedLengthOptions$.pipe().subscribe(options => {
      //console.log('%cIn fetchedLengthOptions$.pipe()', 'background: black; color: LightBlue');

      this.cableLengthOptions = options;
    });

    this.cableFacade.fetchedCableThermalSettingsOptions$.pipe().subscribe(opts => {
      //console.log('%cIn fetchedCableThermalSettingsOptions$.pipe()', 'background: black; color: LightGreen');
    
      this.cableThermalSettingsOptions = opts;      
    })

    this.cableFacade.fetchedInGroundPropertiesOptions$.pipe().subscribe(inGroundPropertiesOpts => {
      //console.log('%cIn fetchedInGroundPropertiesOptions$.pipe()', 'background: black; color: LightGreen');
      
      this.inGroundPropertiesOptions = inGroundPropertiesOpts;
    });

    this.cableFacade.fetchedCalculatedCd$.pipe().subscribe(calculatedCd => {
      //console.log('%cIn fetchedCalculatedCd$.pipe()', 'background: black; color: LightGreen');
      //console.log("calculatedCd: ", calculatedCd);

      this.calculatedCd = calculatedCd;
    });

    this.cableFacade.fetchedCalculatedCa$.pipe().subscribe(calculatedCa => {
      // console.log('%cIn fetchedCalculatedCa$.pipe()', 'background: black; color: LightGreen');
      // console.log("calculatedCa: ", calculatedCa);
      
      this.calculatedCa = calculatedCa;
    })

    this.cableFacade.fetchedCalculatedCs$.pipe().subscribe(calculatedCs => {
      //console.log('%cIn fetchedCalculatedCs$.pipe()', 'background: black; color: LightGreen');
      //console.log("calculatedCs: ", calculatedCs);

      this.calculatedCs = calculatedCs;
    });

    this.cableFacade.fetchedConfigurationOptions$.pipe().subscribe(configurationOpts => {
      //console.log('%cIn fetchedConfigurationOptions$.pipe()', 'background: black; color: LightGreen');
      
      this.configurationOptions = configurationOpts;
    });
  }

  saveCable(projectId: string, cableId: string, cable: ViewCable): void {
    this.store.dispatch(applyCableChanges({projectId: projectId, cableId: cableId, cable: cable}));
    console.log('cable:', cable);
  }

  isFormValid(): boolean {
    var isFormValid = this.isValidCableType && (this.cableLengthComponent?.valid ?? false) &&
      this.isValidDepthOfLay && this.isValidSoilThermalResistivity && this.isValidDistance && this.isValidTemperature;
    return isFormValid;
  }
}