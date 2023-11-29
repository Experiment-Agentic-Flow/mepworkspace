import { Component, Output, EventEmitter, ViewChild } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { WjInputDate } from '@grapecity/wijmo.angular2.input';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { WizardHelper } from '../../../create-project/WizardHelper';
import {
  ProjectDto, ProjectArchitectDto, ProjectClientDto, ProjectsFacade, ProjectArchitectService, ProjectClientService, ProjectService, ProjectTypeDto
} from '@hcworkspace/ecui/shared/projects/data-access';
import { TextInputLogic, TextInputLogicMode, UnitSearchProvider, NameSearchProvider, SuggestionSelection, NameSearchType, KeyboardEventKey, TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { DateTimeFormats, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { FileHelper } from '../../../../../../../../../utils-common/src/lib/components/file-helper/file-helper';

@Component({
  selector: 'twineworkspace-project-settings',
  templateUrl: './project-settings.component.html',
  styleUrls: ['./project-settings.component.scss']
})
export class ProjectSettingsComponent {
  @ViewChild('projectNameInput') projectNameInput: TextInputComponent;
  @ViewChild('wjStartDate') wjStartDate: WjInputDate;
  @Output() projectNameChanged = new EventEmitter<string>();
  @Output() projectSettingsSaved = new EventEmitter<boolean>();

  projectName = new TextInputLogic();
  durationLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);
  locationLogic: TextInputLogic = new TextInputLogic();
  architectLogic: TextInputLogic = new TextInputLogic();
  clientNameLogic: TextInputLogic = new TextInputLogic();
  clientAddressLogic: TextInputLogic = new TextInputLogic();

  unitLogic: TextInputLogic = new TextInputLogic();
  unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
  unitEscapeKeyReverts = true;
  sizeLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

  locationSearchProvider: UnitSearchProvider = new UnitSearchProvider();

  locationEscapeKeyReverts = true;
  //maxLength: number = ProjectDto.constraints.size.maxLength;
  startDate = new Date();
  project: ProjectDto;
  projectNameMaxLength: number = ProjectDto.constraints.name.maxLength;
  clientNameMaxLength: number = ProjectDto.constraints.clientName.maxLength;
  clientLocationMaxLength: number = ProjectDto.constraints.clientLocation.maxLength;
  architectNameMaxLength: number = ProjectDto.constraints.architectName.maxLength;
  locationMaxLength: number = ProjectDto.constraints.location.maxLength;

  isDateDropSelected: boolean;

  projectId: string;
  private ngUnSubscribe = new Subject<void>();
  // Required for duplicate check
  projects: ProjectDto[] = [];
  oldValue: ProjectDto; // TODO: Phase it out
  connectRole: string;
  
  architectSearchProvider = new NameSearchProvider<ProjectArchitectDto>();
  clientSearchProvider = new NameSearchProvider<ProjectClientDto>();
  clientAddressSearchProvider = new NameSearchProvider<ProjectClientDto>();

  client: ProjectClientDto;
  architect: ProjectArchitectDto;
  architectData: ProjectArchitectDto[];
  clientData: ProjectClientDto[];
  selectedArchitectId: string;
  selectedClientName: string;
  selectedDate: Date;
  selectedClientAddress: string;

  // architect, client name and client address special character validation
  restrictedSpecialCharacter: RegExp = /[/^|"<>{}\\]/;
  specialCharacterErrorCode = 'fieldMustBeSpecial3';
  specialCharacterErrorArgs = '/^{}\\"<>|';
  isDroppedDownChanging = false;
  incrementBy = 12;
  durationMaxValue = 120
  incrementalMaxValue = this.durationMaxValue + this.incrementBy;

  private translationLanguageChanged: TranslationLanguageChanged;

  // these are element ids in the HTML that we reference for autocomplete
  autoCompleteIds = {
    location: 'location',
    architect: 'architect',
    clientName: 'clientName',
    clientAddress: 'clientAddress',
    units: 'units'
  };

  loadProjectSettingsData(value: ProjectDto, id: string, connectRole: string = 'USER') {
    this.projectId = id;
    this.project = value;
    this.oldValue = this.project;
    this.connectRole = connectRole;

    this.sizeLogic.value = '';
    this.architectLogic.value = '';
    this.clientNameLogic.value = '';
    this.clientAddressLogic.value = '';
    this.selectedArchitectId = '';
    this.selectedClientName = '';
    this.selectedClientAddress = '';
    this.architectLogic.errorCode = '';
    this.clientNameLogic.errorCode = '';
    this.clientAddressLogic.errorCode = '';


    if (this.project) {
      if (this.project.size) {
        this.sizeLogic.setInitialValue(this.project.size);
      }
      if (this.project.duration) {
        this.durationLogic.setInitialValue(this.project.duration);
      }

      this.locationLogic.value = this.project.location;
      this.startDate = this.project.startDate;
      this.unitLogic.value = this.project.unit;

      if (this.project.name) {
        this.projectName.setInitialValue(this.project.name);
      }

      if (this.project.projectArchitectId) {
        const architect = this.architectData.find(arch => arch.id === this.project.projectArchitectId);
        if (architect) {
          this.architectLogic.value = architect.name;
          this.selectedArchitectId = architect.id;
        }
      }

      if (this.project.projectClientId) {
        const client = this.clientData.find(client => client.id === this.project.projectClientId);
        if (client) {
          this.clientNameLogic.value = client.name;
          this.selectedClientName = client.id;
          this.clientAddressLogic.value = client.address ? client.address : '';
          this.selectedClientAddress = this.clientAddressLogic.value;
        }
      }

      this.unitLogic.errorCode = '';
      this.projectName.errorCode = '';
      this.durationLogic.errorCode = '';

      this.getThumbnailUrl(this.project.id);
      if (this.project.projectTypeId !== null && this.projectTypes) {
        this.projectType = this.projectTypes.firstOrDefault(pt => pt.id === this.project.projectTypeId)?.name;
      }
    }
  }

  constructor(
    private readonly unitRepository: UnitRepository,
    private readonly projectsFacade: ProjectsFacade,
    private readonly architectClient: ProjectArchitectService,
    private readonly clientClient: ProjectClientService,
    public readonly dateTimeFormats: DateTimeFormats,
    private translation: TranslocoService,
    private readonly projectService: ProjectService,
    private readonly sanitizer: DomSanitizer
  ) {
    this.locationEscapeKeyReverts = true;
    this.architectLogic.showError = false;
    this.clientNameLogic.showError = false;
    this.clientAddressLogic.showError = false;

    this.unitLogic.showError = false;
    this.durationLogic.value = "12";
    this.durationLogic.numberMinimumValue = 1;
    this.durationLogic.numberMaximumValue = this.durationMaxValue;

    this.projectName.validatorKey = () => WizardHelper.validateProjectNameKey(this.projectName);
    this.projectName.validatorBlur = () => WizardHelper.validateProjectNameBlur(this.projectName, this.projects.map(p => p.name));
    //this.sizeLogic.validatorKey = () => this.validateProjectSizeKey();

    this.architectLogic.validatorKey = () => this.validateArchitectKey();
    this.architectLogic.validatorBlur = () => this.validateArchitectBlur();
    this.durationLogic.validatorKey = () => false;

    this.clientNameLogic.validatorKey = () => this.validateClientNameKey();
    this.clientNameLogic.validatorBlur = () => this.validateClientNameBlur();
    this.clientAddressLogic.validatorKey = () => this.validateClientAddressKey();
    this.locationLogic.validatorKey = () => WizardHelper.validateLocationKey(this.locationLogic);

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngOnInit() {
    // this.unitsFacade.allUnitOfMeasureAndMetadata$.subscribe(units => {
    //   if (units?.uom) {
    //     this.unitSearchProvider.setItems(units.uom);
    //     this.unitSearchProvider.reloadSuggestions();
    //   }
    // });

    // this.unitsFacade.loadAllUnitOfMeasureAndMetadata();

    this.unitLogic.setInitialValue("");
    this.unitRepository.getUnits().subscribe(units => {
      this.unitSearchProvider.setItems(units);
      this.unitSearchProvider.reloadSuggestions();
    });

    this.loadArchitectAndClient();

    this.projectsFacade.projectUpdated$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(updatedProject => {
      if (updatedProject) {
        this.project = updatedProject;
        this.project.thumbnailUrl = this.thumbnailUrl;
      }
      this.projectSettingsSaved.emit(false);
    });
    // TODO: Handle error

    // TODO: Use Repository???
    // Get them if not done so
    this.projectsFacade.allProjects$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(projects => {
      if (projects) {
        this.projects = projects;
      }
    });
    this.projectsFacade.loadAll();

    this.projectsFacade.allProjectTypes$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(types => {
      this.projectTypes = types;
    });
    this.projectsFacade.loadAllProjectTypes();
  }

  languageChanged() {
    this.sizeLogic.localeChanged();
  }

  ngOnDestroy() {
    if (this.ngUnSubscribe) {
      this.ngUnSubscribe.next();
      this.ngUnSubscribe.complete();
      this.ngUnSubscribe = undefined;
      this.translationLanguageChanged.destroy();
    }
  }

  onFocusProjectNameInput(){
    const element = document.getElementById("projectName");
    if (element) {
      element.focus();
    }
  }

  onTabPencilIcon(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.onFocusProjectNameInput();
    }
  }
 
  beginEdit() {
    setTimeout(() => {
      if (this.projectNameInput != undefined && this.projectNameInput.input && this.projectNameInput.input.nativeElement) {
        if(this.projectNameInput.input.nativeElement.setSelectionRange) {
          const len = this.projectNameInput.input.nativeElement.value.length;
          this.projectNameInput.input.nativeElement.setSelectionRange(len, len);
          this.projectNameInput.input.nativeElement.focus();
        }
      }
    });
  }

  onKeyPressPencilIcon(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  loadArchitectAndClient() {
    // Load architects
    this.architectClient.get().subscribe(
      (data: ProjectArchitectDto[]) => {
        this.architectData = data;
        this.architectSearchProvider.setItems(this.architectData);
        this.architectSearchProvider.reloadSuggestions();
      },
      error => console.log('Error getting architects', error)
    );

    // Load clients
    this.clientClient.get().subscribe(
      (data: ProjectClientDto[]) => {
        this.clientData = data;
        this.clientSearchProvider.setItems(this.clientData);
        this.clientSearchProvider.reloadSuggestions();
      },
      error => console.log('Error getting customer clients', error)
    );
  }

  saveSettings() {
    const patch = new JsonPatch();

    if (!this.projectName.hasError && this.projectName.value && this.oldValue && this.projectName.value !== this.oldValue.name) {
      patch.replace('/name', this.projectName.value.trim());
      this.projectNameChanged.emit(this.projectName.value.trim());
    }

    if (!this.locationLogic.hasError && this.oldValue && this.locationLogic.value !== this.oldValue.location) {
      if (this.locationLogic.value) {
        patch.replace('/location', this.locationLogic.value.trim());
      } else {
        patch.replace('/location', this.locationLogic.value);
      }
    }

    if (
      this.architectLogic.hasValue &&
      !this.architectLogic.hasError && this.oldValue && 
      this.selectedArchitectId !== this.oldValue.projectArchitectId
    ) {
      patch.replace('/projectArchitectId', this.selectedArchitectId);
    }

    if (this.startDate && this.oldValue && this.startDate !== this.oldValue.startDate && this.isDateDropSelected) {
      this.selectedDate = new Date(this.startDate);
      this.selectedDate.setDate(this.selectedDate.getDate());
      patch.replace('/startDate', this.selectedDate.toDateString());
    }

    if (this.durationLogic.hasValue && !this.durationLogic.hasError && (this.durationLogic.integerValue <= this.durationMaxValue) ) {
      if (this.oldValue && this.oldValue.duration && this.durationLogic.integerValue !== this.oldValue.duration) {
        patch.replace('/duration', this.durationLogic.value);
      } else if (this.oldValue && !this.oldValue.duration) {
        patch.replace('/duration', this.durationLogic.value);
      }
    }
    if (this.durationLogic.integerValue <= this.durationMaxValue) {
       this.durationLogic.errorCode = '';
    }

    if (
      this.clientNameLogic.hasValue &&
      !this.clientNameLogic.hasError && this.oldValue && 
      this.oldValue.projectClientId !== this.selectedClientName &&
      this.selectedClientName
      ) {
      patch.replace('/projectClientId', this.selectedClientName);
    }

    if (!this.sizeLogic.hasError) {
      if (this.oldValue && this.oldValue.size && this.sizeLogic.floatingPointValue !== this.oldValue.size) {
        patch.replace('/size', this.sizeLogic.value);
      } else if (this.oldValue && !this.oldValue.size && this.sizeLogic.value) {
        patch.replace('/size', this.sizeLogic.value);
      }
    }

    if (!this.unitLogic.hasError && this.oldValue && this.unitLogic.value !== this.oldValue.unit) {
      patch.replace('/unit', this.unitLogic.value);
    }

    if (patch.items.length > 0) {
      this.projectSettingsSaved.emit(true);
      this.projectsFacade.updateProject(this.projectId, patch);
    }
  }

  get toolTipProjectName() {
    return this.projectName.hasValue ? this.projectName.value : '';
  }

  // Architect
  onArchitectSelected(architectSelected: SuggestionSelection) {
    const element = document.getElementById('architectInput');
    if(element)
      element.focus();
    this.architect = (architectSelected.suggestion as NameSearchType<ProjectArchitectDto>).getValue();
    this.architectLogic.value = Object.throwIfUndefined(this.architect.name);
    this.selectedArchitectId = Object.throwIfUndefined(this.architect.id);
    this.saveSettings();
  }

  // Client name
  onClientNameSelected(clientNameSelected: SuggestionSelection) {
    const element = document.getElementById('clientNameInput');
    if(element)
      element.focus();
    this.client = (clientNameSelected.suggestion as NameSearchType<ProjectClientDto>).getValue();
    this.clientNameLogic.value = Object.throwIfUndefined(this.client.name);
    this.clientAddressLogic.value = this.client.address ? this.client.address : '';
    this.selectedClientAddress = this.clientAddressLogic.value;
    this.selectedClientName = Object.throwIfUndefined(this.client.id);
    this.saveSettings();
  }

  // Make sure client is valid
  onClientAddress(selected: SuggestionSelection) {
    const element = document.getElementById('clientAddressInput');
    if(element)
      element.focus();
    if (selected.sender === this.autoCompleteIds.clientAddress && this.client) {
      const address = selected.suggestion.getValue();
      this.clientAddressLogic.value = address;
      this.selectedClientAddress = this.clientAddressLogic.value;
      this.updateClientAddress(address);
      this.saveSettings();
    }
  }

  onSuggestionSelected(selected: SuggestionSelection ) {
    // const element = document.getElementById('project-units-comboInput');
    // if(element)
    //   element.focus();

    const value = this.unitSearchProvider.getSelectedValue(selected);
    this.unitLogic.value = value;
    this.saveSettings();
  }

  onSuggestionEntered(id: string) {
    // id must match those in template
    if (id) {
      switch (id) {
        case this.autoCompleteIds.architect:
          if (this.architectLogic.hasValue) this.addUpdateArchitect(this.architectLogic.value);
          break;
        case this.autoCompleteIds.clientName:
          if (this.clientNameLogic.hasValue) this.addUpdateClient(this.clientNameLogic.value);
          break;
        case this.autoCompleteIds.clientAddress:
          // Make sure client is valid
          if (this.clientAddressLogic.hasValue && this.selectedClientName)
            this.updateClientAddress(this.clientAddressLogic.value);
          break;
        case this.autoCompleteIds.units:
          if (this.unitLogic.hasValue) {
            const value = this.unitSearchProvider.getEnteredValue(this.unitLogic.value);
            if (!value) {
              this.unitLogic.errorCode = 'noMatchesFound';
            }
          }
      }
    }
  }

  public addUpdateArchitect(name: string) {
    const nameof = <T>(name: keyof T) => name;
    const create = WizardHelper.prepareAddUpdate(
      this,
      name,
      nameof<ProjectSettingsComponent>('architect'),
      this.architectSearchProvider
    );

    // TODO: Feedback
    if (create === WizardHelper.Create) {
      // Add new architect
      this.projectSettingsSaved.emit(true);
      this.architect = new ProjectArchitectDto();
      this.architect.name = name;

      this.architectClient.add(this.architect).subscribe(
        (data: ProjectArchitectDto) => {
          if (data) {
            this.architect = data;
            this.architectSearchProvider.addItem(this.architect);
            this.architectSearchProvider.reloadSuggestions();
            this.selectedArchitectId = this.architect.id;
            this.architectLogic.value = this.architect.name;
            this.saveSettings();
          }
        },
        error => console.log(`Error adding architect: ${name}`, error)
      );
      setTimeout(() => this.projectSettingsSaved.emit(false), 250);
    }
    else if (create === WizardHelper.Update) {
      // Update name of existing architect
      const patch = new JsonPatch();
      if (name) {
        patch.replace('/name', name);
      }

      if (patch.items.length > 0) {
        this.architectClient
          .update(Object.throwIfUndefined(this.architect.id), patch)
          .subscribe(
            () => this.architectSearchProvider.reloadSuggestions(),
            error => console.log(`Error updating name for architect: ${this.architect.id}`, error)
          );
      }
    }
    // this.projectSettingsSaved.emit(false);
  }

  public addUpdateClient(name: string) {
    const nameof = <T>(name: keyof T) => name;
    const create = WizardHelper.prepareAddUpdate(
      this,
      name,
      nameof<ProjectSettingsComponent>('client'),
      this.clientSearchProvider
    );

    // TODO: Feedback
    if (create === WizardHelper.Create) {
      // Add new client
      this.projectSettingsSaved.emit(true);
      this.client = new ProjectClientDto();
      this.client.name = name;
      this.clientClient.add(this.client).subscribe(
        (data: ProjectClientDto) => {
          if (data) {
            this.client = data;
            this.clientSearchProvider.addItem(this.client);
            this.clientSearchProvider.reloadSuggestions();

            this.selectedClientName = this.client.id;
            this.clientNameLogic.value = this.client.name;
            this.saveSettings();
          }
        },
        error => console.log(`Error adding customer's client: ${name}`, error)
      );
      setTimeout(() => this.projectSettingsSaved.emit(false), 250);
    } else if (create === WizardHelper.Update) {
      const patch = new JsonPatch();
      if (name) {
        patch.replace('/name', name);
      }

      if (patch.items.length > 0) {
        // Update name of existing architect
        this.clientClient
          .update(Object.throwIfUndefined(this.client.id), patch)
          .subscribe(
            () => this.clientSearchProvider.reloadSuggestions(),
            error => console.log(`Error updating name for customer's client: ${this.client.id}`, error)
          );
      }
    }
    // this.projectSettingsSaved.emit(false);
  }

  public updateClientAddress(address: string) {
    const patch = new JsonPatch();
    if (address && address !== this.selectedClientAddress) {
      patch.replace('/address', address);
    }
    if (patch.items.length > 0) {
      this.projectSettingsSaved.emit(true);
      this.clientClient.update(Object.throwIfUndefined(this.selectedClientName), patch).subscribe(
        (data: ProjectClientDto) => {
          if (data) {
            this.selectedClientAddress = data.address;
            this.loadArchitectAndClient();
            this.saveSettings();
          }
        },
        error => console.log(`Error updating address for client '${this.client.name}'`, error)
      );
      setTimeout(() => this.projectSettingsSaved.emit(false), 250);
    }
  }

  // validateProjectSizeKey(): boolean {
  //   return EstimateValidator.validateProjectSizeKey(this.sizeLogic, ProjectDto.constraints.size.maxLength);
  // }

  /*validateLocationKey(): boolean {
    if (this.locationLogic?.value?.length > ProjectDto.constraints.location.maxLength) {
      this.locationLogic.errorCode = 'fieldMustBeFewerChars';
      this.locationLogic.errorArgs = { maxLength: ProjectDto.constraints.location.maxLength };
      return false;
    }
    this.locationLogic.errorCode = '';
    return true;
  }*/

  validateArchitect(event: boolean) {
    if(!event) {
      this.validateArchitectBlur();
    }
  }

  validateClient(event: boolean) {
    if(!event) {
      this.validateClientNameBlur();
    }
  }

  dateChanged() {
    if ((this.isDateDropSelected) || (this.oldValue && (this.startDate !== this.oldValue.startDate))) {
      this.isDateDropSelected = true;
      this.saveSettings();
    }
    this.isDateDropSelected = false;
  }

  initDate() {
    const self = this;
    this.wjStartDate.calendar.hostElement.addEventListener(
      'click',
      () => {
        self.isDateDropSelected = true;
      },
      true
    );
  }

  isDroppedDown() {
    this.isDroppedDownChanging = !this.isDroppedDownChanging;
  }

  lostFocus() {
    if( this.isDroppedDownChanging ) {
      this.wjStartDate.focus();
    }
    this.isDroppedDownChanging = false;
  }

  /*validateNameKey(): boolean {
    if (this.projectName.value.length > ProjectDto.constraints.name.maxLength) {
      this.projectName.errorCode = 'fieldMustBeFewerChars';
      this.projectName.errorArgs = { maxLength: ProjectDto.constraints.name.maxLength };
      return false;
    }

    else if(this.projectName.value.match(/[/:*?"<>|\\]/)){
      this.projectName.errorCode = 'fieldMustBeSpecial3';
      this.projectName.errorArgs = {fieldName:"Project Name", specialChar: "/:*?"+'"'+"<>|\\" };
      return false;
    }

    else if(this.projectName.value.endsWith('.')){
      this.projectName.errorCode = 'fieldEndsWithDot';
      this.projectName.errorArgs = {fieldName:"Project Name", specialChar: "." };
      return false;
    }

    this.projectName.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.projectName.hasValue || this.projectName.value.trim() === '') {
      this.projectName.errorCode = 'fieldIsRequired';
      return false;
    }
    if (this.projectName.dirty && this.projectName.value !== undefined) {
      const trim = this.projectName.value.trim();
      if (this.projectName.value !== trim) this.projectName.value = trim;

      if (this.projectName.value.length > ProjectDto.constraints.name.maxLength) {
        this.projectName.errorCode = 'fieldMustBeFewerChars';
        this.projectName.errorArgs = { maxLength: ProjectDto.constraints.name.maxLength };
        return false;
      }

      if (this.projectName.value.length > 0 && this.projectName.value.length < ProjectDto.constraints.name.minLength) {
        this.projectName.errorCode = 'fieldMustBeMoreChars';
        this.projectName.errorArgs = { minLength: ProjectDto.constraints.name.minLength };
        return false;
      }

      if(this.projectName.value.match(/[/:*?"<>|\\]/)){
        this.projectName.errorCode = 'fieldMustBeSpecial3';
        this.projectName.errorArgs = {fieldName:"Project Name", specialChar: "/:*?"+'"'+"<>|\\" };
        return false;
      }

      if(this.projectName.value.endsWith('.')){
        this.projectName.errorCode = 'fieldEndsWithDot';
        this.projectName.errorArgs = {fieldName:"Project Name", specialChar: "." };
        return false;
      }

      if (this.projectName.hasError) return false;
    }

    if (this.projects && this.projectName.dirty) {
      const nameInUse = this.projects.any(p => p.name.toLowerCase() === this.projectName.value.toLowerCase());
      this.projectName.errorCode = nameInUse ? 'projectNameAlreadyExists' : '';
      return false;
    }
    this.projectName.errorCode = '';
    return true;
  }*/

  validateArchitectKey(): boolean {
    return WizardHelper.validateAddressNameKey(this.architectLogic, ProjectArchitectDto.constraints.name.maxLength);
  }

  validateArchitectBlur(): boolean {
    return WizardHelper.validateLength(this.architectLogic, ProjectArchitectDto.constraints.name.minLength, ProjectArchitectDto.constraints.name.maxLength);
  }

  public getInnerHtmlById(id: string): string {
    let innerHtml = '???';
    const element = document.getElementById(id);
    if (element) innerHtml = element.innerHTML;

    return innerHtml;
  }

  tooltipArchitectCombo(noItemsMessage: string): string {
    if (!this.architectSearchProvider.hasItems) return noItemsMessage;
    else if (this.architectLogic.hasValue) return this.architectLogic.value;
    else return '';
  }

  validateClientNameKey(): boolean {
    return WizardHelper.validateAddressNameKey(this.clientNameLogic, ProjectClientDto.constraints.name.maxLength);
  }

  validateClientNameBlur(): boolean {
    return WizardHelper.validateLength(this.clientNameLogic, ProjectClientDto.constraints.name.minLength, ProjectClientDto.constraints.name.maxLength);
  }

  validateClientAddressKey(): boolean {
    return WizardHelper.validateAddressNameKey(this.clientAddressLogic, ProjectClientDto.constraints.name.maxLength);
  }

  tooltipClientCombo(noItemsMessage: string): string {
    if (!this.clientSearchProvider.hasItems) return noItemsMessage;
    else if (this.clientNameLogic.hasValue) return this.clientNameLogic.value;
    else return '';
  }

  get tooltipAddress() {
    return this.clientAddressLogic.hasValue ? this.clientAddressLogic.value : '';
  }

  private projectTypes: ProjectTypeDto[];
  private projectType: string;
  private thumbnailUrl: SafeUrl;
  get hasThumbnail(): boolean { return this.thumbnailUrl !== undefined }

  private getThumbnailUrl(id: string) {
    this.projectService.getThumbnail(id).subscribe(
      blob => {
          if (blob) {
            var ou = URL.createObjectURL(blob);
            var su = this.sanitizer.bypassSecurityTrustUrl(ou);
            this.thumbnailUrl = this.project.thumbnailUrl = su;
          }
      }
    );
  }

  // any for UT
  setFile(event: any) {
    const files = event.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (FileHelper.isImageFile(file.name)) {
        this.projectSettingsSaved.emit(true);
        const formData = new FormData();
        formData.append('file', file, file.name);
        this.projectService.setThumbnail(this.project.id, formData).subscribe(
          () => {
            this.getThumbnailUrl(this.project.id);
            this.projectSettingsSaved.emit(false);
          },
          error => {
            console.log("Error uploading thumbnail", error)
            this.projectSettingsSaved.emit(false);
          }
        )
      }
    }
  }

  fileBrowse() {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    fileInput.click();
  }
}
