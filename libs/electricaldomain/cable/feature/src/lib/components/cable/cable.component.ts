
import { Component, OnInit, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { CableEntity, ViewCable, CableTypeOptions, CableEuroClassificationOptions, InstallationMethodOptions, CableLengthOptions, AllowanceType } from "../../../../../data-access/src/lib/+state/cable.models";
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
    this.cableLengthOptions = {} as CableLengthOptions;

    // Proprieties used for Validation
    this.isValidCableType = true;
  }

  isLoaded$: Observable<boolean>;
  projectId: string;
  cableId: string;

  cable: ViewCable;
  cableTypeOptions: CableTypeOptions | undefined;
  cableEuroClassificationOptions: CableEuroClassificationOptions | undefined;
  installationMethodOptions: InstallationMethodOptions | undefined;
  cableLengthOptions: CableLengthOptions | undefined;

  @ViewChild(CableLengthComponent) cableLengthComponent!: CableLengthComponent;
  
  // Proprieties used for Validation
  isValidCableType: boolean;

  ngOnInit(): void {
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

      this.cableTypeOptions = cableTypeOpts
    });

    this.cableFacade.fetchedEuroClassificationOptions$.pipe().subscribe(cableEuroClassificationOpts => {
      //console.log('%cIn fetchedEuroClassificationOptions$.pipe()', 'background: black; color: LightGreen');

      this.cableEuroClassificationOptions = cableEuroClassificationOpts
    });

    this.cableFacade.fetchedInstallationMethodOptions$.pipe().subscribe(installationMethodOpts => {
      //console.log('%cIn fetchedInstallationMethodOptions$.pipe()', 'background: black; color: LightGreen');
      
      this.installationMethodOptions = installationMethodOpts
    });

    this.cableFacade.fetchedLengthOptions$.pipe().subscribe(options => {
      console.log('%cIn fetchedLengthOptions$.pipe()', 'background: black; color: LightBlue');

      this.cableLengthOptions = options
    });
  }

  saveCable(projectId: string, cableId: string, cable: ViewCable): void {
    console.log("cableLengthForm.valid is: ", this.cableLengthComponent?.cableLengthForm.valid);
    if (!this.cableLengthComponent.cableLengthForm.valid) { return; }

    cable.cableLength = {
      length: this.cableLengthComponent?.length,
      shouldOverrideDesignAllowance: this.cableLengthComponent.shouldOverrideDesignAllowance,
      overrideDesignAllowance: this.cableLengthComponent.overrideDesignAllowance,
      overrideDesignAllowanceType: +this.cableLengthComponent.overrideDesignAllowanceType,
      distance: 0
    }
    console.log("aaaa is: ", this.cableLengthComponent.shouldOverrideDesignAllowance);
    console.log("bbbb is: ", +this.cableLengthComponent.shouldOverrideDesignAllowance);
    console.log("cable.cableLength is: ", cable.cableLength);

    this.store.dispatch(applyCableChanges({projectId: projectId, cableId: cableId, cable: cable}));
    console.log('cable:', cable);
  }

  isFormValid(): boolean {
    var isFormValid = this.isValidCableType;
    return isFormValid;
  }
}