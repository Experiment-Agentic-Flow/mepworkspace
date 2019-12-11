import { take, tap, map } from 'rxjs/operators';
import { pipe } from 'rxjs';
import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { SystemSetupViewModel, MeasurementSystem, ItemService, ContextSetting} from '@hcworkspace/persist';
import { System } from '@hcworkspace/persist';
import { NgSelectComponent } from '@ng-select/ng-select';
import { DxFormComponent } from 'devextreme-angular';
import { ActivatedRoute } from '@angular/router';
import { StateService } from '@hcworkspace/content-data';
import { Discriminator } from '@hcworkspace/adminpicklist';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {

  @ViewChild(NgSelectComponent, { static: true }) selectBox: NgSelectComponent;
  @ViewChild(DxFormComponent, { static: false }) form: DxFormComponent;
  @Output() systemSelected: EventEmitter<System> = new EventEmitter();

  systems$;
  systems: SystemSetupViewModel[];
  newSystemName: string;
  popupVisible = false;
  newSystem: any;
  defaultMeasurementSystem: MeasurementSystem;
  uoms: string[];
  translationSystems: { saveSystem: any, selectSystem: any, createSystem: any };

  submitButtonOptions: any = {
    type: 'default',
    width: '100%',
    elementAttr: { id: 'btnSave' },
    useSubmitBehavior: true
  }

  constructor(private route: ActivatedRoute, private itemsService: ItemService, 
    private contentDataStateService: StateService, 
    private translocoService: TranslocoService) {
    this.translationSystems = translocoService.translateObject('systems');
    this.submitButtonOptions.text = this.translationSystems.saveSystem;

   
    
   }

  ngOnInit() {
    this.initUomOptions();
    
    this.systems$ = this.itemsService.getEstimateSystemSetup().pipe(tap(x=>{
      this.defaultMeasurementSystem = x[0].measurementSystem;
         this.selectBox.open();
    }));
    
   //cold service so don't need to destroy
   //these are the NUD created systems context = 4/Tenant_Publish
  
 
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
      this.contentDataStateService.isUkLicense$.pipe(take(1)).subscribe(result => isUkLicense = result);

      const newEstimateSystemFromTenant: SystemSetupViewModel = {
        id: '',
        context: ContextSetting.Estimate,
        estimateId: '',
        name: name,
        color: "#ff0000", //just a default color of red
        createdDate: null,
        modifiedDate: null,
        delete: false,
        pickLists: null,
        update: false, // used in app to indicate if this object is in update mode
        jobItem: false,
        measurementSystem: uomNewSystem,
        originalSeedSystemId: null,
        discriminator: isUkLicense ? Discriminator.UK : Discriminator.US
      }

      this.systemSelected.emit(newEstimateSystemFromTenant);
    }
    

    return { name: name, tag: true };
  }


  
}