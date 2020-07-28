import { take, tap } from 'rxjs/operators';
import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ContextSetting, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { NgSelectComponent } from '@ng-select/ng-select';
import { DxFormComponent } from 'devextreme-angular';
import { StateService } from '@hcworkspace/content-data';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { SystemSetupViewModel, PicklistService } from '@hcworkspace/hcui/picklist/data-access';
import { System } from '../../models/system.model';

@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {

  @ViewChild(NgSelectComponent, { static: true }) selectBox: NgSelectComponent;
  @ViewChild(DxFormComponent, { static: false }) form: DxFormComponent;
  @Input() estimateIndustry: DiscriminatorIndustry;
  @Output() systemSelected: EventEmitter<System> = new EventEmitter();

  systems$;
  systems: SystemSetupViewModel[];
  newSystemName: string;
  popupVisible = false;
  newSystem: any;
  defaultMeasurementSystem: MeasurementSystem;
  uoms: string[];
  translationSystems: { saveSystem: any, selectSystem: any, createSystem: any, addSystem: any };
  estimateIndustry$

  submitButtonOptions: any = {
    type: 'default',
    width: '100%',
    elementAttr: { id: 'btnSave' },
    useSubmitBehavior: true
  }

  constructor(private picklistService: PicklistService,
    private contentDataStateService: StateService,
    translocoService: TranslocoService) {
    this.translationSystems = translocoService.translateObject('systems');
    this.submitButtonOptions.text = this.translationSystems.saveSystem;
   }

  ngOnInit() {
    this.initUomOptions();
    
    this.systems$ = this.picklistService.getEstimateSystemSetup(this.estimateIndustry).pipe(tap(x => {
      this.defaultMeasurementSystem = x[0].measurementSystem;
         this.selectBox.open();
    }));
  }

  initUomOptions() {
    const units = Array<string>();
    for (const key in MeasurementSystem) {
      if (MeasurementSystem.hasOwnProperty(key)) {
        units.push(MeasurementSystem[key].toString());
      }
    }
    this.uoms = units;
  }

  addTag(name) {
    return { name: name, tag: true };
  }

  onChange(system: any) {
    this.systemSelected.emit(system);
  }

  onSearch(search) {
    this.newSystemName = search.term;
  }

  //this is when user enters a custom system by typing it in and circumvents the popup
  onAddNewItem = (name) => {
    // if user provided system name, we're done here else throw up a new system form and get the system name
    if (name) {
      const uomNewSystem = this.defaultMeasurementSystem;

      let isUkLicense = false;
      let isCHLicense = false;

      this.contentDataStateService.isUkLicense$.pipe(take(1)).subscribe(result => isUkLicense = result);
      this.contentDataStateService.isCHLicense$.pipe(take(1)).subscribe(result => isCHLicense = result);


      const newEstimateSystemFromTenant: SystemSetupViewModel = {
        id: Guid.create().toString(),
        context: ContextSetting.Estimate,
        estimateId: '',
        name: name,
        color: "",
        createdDate: null,
        modifiedDate: null,
        delete: false,
        pickLists: null,
        update: false, // used in app to indicate if this object is in update mode
        jobItem: false,
        measurementSystem: uomNewSystem,
        originalSeedSystemId: null,
        discriminator: isUkLicense ? Discriminator.UK : (isCHLicense ? Discriminator.CH : Discriminator.US)
      }

      this.systemSelected.emit(newEstimateSystemFromTenant);
    }


    return { id: Guid.create().toString(), name: name, tag: true };
  }



}
