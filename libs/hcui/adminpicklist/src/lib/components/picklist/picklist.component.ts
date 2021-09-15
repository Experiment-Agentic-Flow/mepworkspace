import { Component, OnInit, Input, EventEmitter, Output, ViewChild, OnDestroy } from '@angular/core';
import { DxFormComponent, DxButtonComponent } from 'devextreme-angular';
import { ToastService } from '@hcworkspace/utils-common';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { takeWhile, take, map } from 'rxjs/operators';
import { StateService } from '@hcworkspace/content-data';
import { Discriminator, RegionIndustryOption, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest } from 'rxjs';
import {
  SystemViewModel,
  ManufacturerViewModel,
  ContextSetting,
  PickList
} from '@hcworkspace/hcui/picklist/data-access';
import { AddPartModel } from '../../model/addPart.model';
import { AdminPicklistService } from '../../services/adminpicklist.service';

class SystemData implements SystemViewModel {
  id: string;
  context: ContextSetting;
  estimateId: string;
  name: string;
  color: string;
  measurementSystem: MeasurementSystem;
  createdDate: string | Date;
  modifiedDate: string | Date;
  delete: boolean;
  jobItem: boolean;
  originalSeedSystemId: string;
  discriminator: Discriminator;
  industry: DiscriminatorIndustry;
}

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit, OnDestroy {
  @Input() systems: SystemViewModel[];
  @Input() manufacturers: ManufacturerViewModel[];
  @Input() allpicklists: PickList[];
  @Input() beforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() beforeSavingPicklist: EventEmitter<{ picklistName: string; id: string }> = new EventEmitter();
  @Output() beforeSavingPart: EventEmitter<{
    fittingEntryIdVal: string;
    selectedPicklistId: string;
  }> = new EventEmitter();
  @Output() picklistPartShown: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystems: EventEmitter<SystemViewModel[]> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickList[]> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() deleteSystemSelected: EventEmitter<SystemViewModel> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickList> = new EventEmitter();
  @Output() reorderParts: EventEmitter<PickList> = new EventEmitter();
  @Output() reorderPicklists: EventEmitter<PickList[]> = new EventEmitter();
  @Output() deleteSelectedPicklist: EventEmitter<PickList> = new EventEmitter();
  @Output() publishPicklists: EventEmitter<any> = new EventEmitter();
  @Output() discardDirtyPicklists: EventEmitter<any> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickList> = new EventEmitter();
  @Output() editSingleSystem: EventEmitter<SystemViewModel> = new EventEmitter();
  @ViewChild(DxFormComponent) newSystemForm: DxFormComponent;
  @ViewChild('publishNUD') publishNUD: DxButtonComponent;
  @ViewChild('revertNUD') revertNUD: DxButtonComponent;

  systemsDataSource: DataSource;

  currentColor = '#ffc0cb';
  uoms: string[] = [...Object.values(MeasurementSystem)];
  onSystemsReorderd$ = this.adminPicklistService.systemsReordered$;
  newSystem: SystemViewModel = {
    id: '',
    estimateId: '',
    context: null,
    name: '',
    color: this.currentColor,
    measurementSystem: null,
    createdDate: null,
    modifiedDate: null,
    delete: false,
    jobItem: false,
    originalSeedSystemId: null,
    discriminator: null,
    industry: null
  };

  buttonOptionsCreateNewSystem: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: 'btnSaveNewSystem' },
    width: '100px'
  };

  showCreateNewSystem = false;
  isPopupVisible = false;
  picklistUpdateVisible: boolean;
  picklistPartVisible: boolean;
  selectedSystem: SystemViewModel;
  selected: PickList;
  picklistNameUniqueVal: boolean;
  alive = true;

  //discriminators = [Discriminator.UK, Discriminator.US];
  discriminatorsNew: Array<RegionIndustryOption> = [
    {
      name: 'UK',
      region: Discriminator.UK,
      industry: DiscriminatorIndustry.Mechanical
    },
    {
      name: 'US: Mechanical',
      region: Discriminator.US,
      industry: DiscriminatorIndustry.Mechanical
    },
    // UK: Electrical is not a thing yet
    // {
    //   name: "UK: Electrical",
    //   region: Discriminator.UK,
    //   industry: DiscriminatorIndustry.Electrical
    // },
    {
      name: 'US: Electrical',
      region: Discriminator.US,
      industry: DiscriminatorIndustry.Electrical
    },
    {
      name: 'CH',
      region: Discriminator.CH,
      industry: DiscriminatorIndustry.Mechanical
    }
  ];
  selectedDiscriminator: RegionIndustryOption;

  constructor(
    private toastService: ToastService,
    private contentDataStateService: StateService,
    private adminPicklistService: AdminPicklistService
  ) {
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
  }

  ngOnInit() {
    this.monitorNewSystems();
    this.setDataSource();
    this.picklistUpdateVisible = true;
    this.picklistPartVisible = false;
  }

  filterDataSource(event) {
    // filter datasource based on discriminator
    this.selectedDiscriminator = event.value;
    this.systemsDataSource.filter([
      ['discriminator', '=', this.selectedDiscriminator.region],
      'and',
      ['industry', '=', this.selectedDiscriminator.industry]
    ]);
    this.systemsDataSource.load();

    //enable publish and discard buttons
    this.publishNUD.instance.option('disabled', false);
    this.revertNUD.instance.option('disabled', false);
  }

  //Called from ngOnInit
  monitorNewSystems() {
    this.adminPicklistService.systemsToUpdate$.pipe(takeWhile(() => this.alive)).subscribe(systemRecs => {
      if (systemRecs) {
        this.systems = systemRecs;
        this.setDataSource();
      }
    });
  }

  setDataSource() {
    const filterExpression = this.selectedDiscriminator
      ? [
        ['discriminator', '=', this.selectedDiscriminator.region],
        'and',
        ['industry', '=', this.selectedDiscriminator.industry]
      ]
      : undefined;
    this.systemsDataSource = new DataSource({
      store: new ArrayStore({
        data: this.systems
      }),
      filter: filterExpression
    });
  }

  onItemRendered(e) {
    e.itemElement.style.border = 'solid';
    e.itemElement.style.borderColor = 'black';
    e.itemElement.style.marginBottom = '15px';
    e.itemElement.parentElement.style.marginBottom = '15px';
    e.itemElement.parentElement.style.marginTop = '15px';
    return e.itemData;
  }

  onPicklistUpdateVisible(e: SystemViewModel) {
    this.selectedSystem = e;
    this.picklistUpdateVisible = false;
    this.picklistPartVisible = true;
    this.picklistPartShown.emit(true);
  }

  onCreateSystem() {
    this.isPopupVisible = true;
  }

  onDiscarWIP() {
    //devnote: Revert Change button functionality: dirty picklists are discarded: delete the work in progress ContextSetting.Seed records
    //and revert back to ContextSetting.Seed_Publish records
    this.discardDirtyPicklists.emit(<any>{ discriminator: this.selectedDiscriminator });
  }

  onPublishNUD() {
    const filteredPicklist = this.allpicklists.filter(
      item =>
        item.discriminator === this.selectedDiscriminator.region &&
        item.industry === this.selectedDiscriminator.industry
    );

    if (filteredPicklist.length === 0) {
      this.toastService.error('At least one picklist is required per system.');
      return;
    }

    const systemMissingPicklist = filteredPicklist.find(
      x =>
        x.systemOrder.length === 0 && (x.context === ContextSetting.Seed || x.context === ContextSetting.Seed_Publish)
    );
    if (systemMissingPicklist) {
      this.toastService.error('At least one picklist is required per system.');
      return;
    }

    //devnote: Publish to users button functionality: We are publishing the New Users Database/NUD.
    //The work in progress ContextSetting.Seed records will be cloned to ContextSetting.Seed_Publish records
    this.publishPicklists.emit(<any>{ discriminator: this.selectedDiscriminator });
  }

  onCancel(e) {
    this.newSystemForm.instance.resetValues();
    this.isPopupVisible = false;
  }

  onBackButtonClicked(e) {
    this.picklistPartVisible = false;
    this.picklistUpdateVisible = true;
  }

  onAddNewBDItem(e) {
    this.addNewBDItem.emit(e);
  }

  onSaveSystemWithPicklist(e) {
    this.saveSystemWithPicklist.emit(e);
  }

  onFormSubmit(e) {
    const data: SystemData = new SystemData();
    data.color = this.currentColor;
    data.name = this.newSystem.name;
    data.measurementSystem = this.newSystem.measurementSystem;
    data.context = ContextSetting.Seed;
    data.delete = false;
    data.jobItem = this.newSystem.jobItem;

    combineLatest([this.contentDataStateService.isUkLicense$, this.contentDataStateService.isCHLicense$])
      .pipe(
        take(1),
        map(([isUkLicense, isChLicense]) => {
          data.discriminator = isUkLicense ? Discriminator.UK : isChLicense ? Discriminator.CH : Discriminator.US;
        })
      )
      .subscribe();

    this.isPopupVisible = false;
    if (!this.systems) {
      this.systems = new Array<SystemViewModel>();
    }

    this.systems.push(data);
    this.saveSystems.emit(this.systems);
    this.setDataSource();
    this.newSystemForm.instance.resetValues();
  }

  onColorChange(e) {
    this.currentColor = e;
  }

  validateCallBackSystemNotTaken(e) {
    const result = this.beforeSavingSystem(e.value, this.newSystem.id);
    e.isValid = result;
    return e.isValid;
  }

  onPicklistNameUniqueEmit(
    e //pickListUniqueModel
  ) {
    this.beforeSavingPicklist.emit(e);
  }

  onBDPartUniqueEmit(
    e //partUniqueModel
  ) {
    this.beforeSavingPart.emit(e);
  }

  onDeleteSystemSelected(e: SystemViewModel, index: number) {
    e.delete = true;
    this.deleteSystemSelected.emit(e);
    this.setDataSource();
  }

  onEditSelectedPicklist(e: PickList) {
    this.editSelectedPicklist.emit(e);
    this.setDataSource();
  }

  onDeleteSelectedPicklist(e: PickList) {
    this.deleteSelectedPicklist.emit(e);
  }

  onSelectedPicklistEmit(e) {
    this.selectedPicklistEmit.emit(e);
    this.setDataSource();
  }

  onReorderParts(e: PickList) {
    this.reorderParts.emit(e);
  }

  onReorderPicklists(e) {
    this.reorderPicklists.emit(this.allpicklists);
  }

  onEditSingleSystem(e: SystemViewModel) {
    this.editSingleSystem.emit(e);
  }

  // This code doesn't run: HON-5771 HON-6780 "allowItemReordering" deprecated in DevExtreme v20.2
  // Removed as acceptable breaking change because adminpicklist will be retired after moving to WBS
  itemReordered(e: { fromIndex: number; toIndex: number }) {
    const originalSystems = this.systems;
    this.systems = this.reorderSystemsArray(e, originalSystems);
    this.saveSystems.emit(this.systems);
    this.setDataSource();
  }

  reorderSystemsArray(e, originalArray: SystemViewModel[]) {
    const movedItem = originalArray.find((item, index) => index === e.fromIndex);
    const remainingItems = originalArray.filter((item, index) => index !== e.fromIndex);

    const reorderedItems = [...remainingItems.slice(0, e.toIndex), movedItem, ...remainingItems.slice(e.toIndex)];
    return reorderedItems;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
