import { Component, OnInit, OnDestroy } from '@angular/core';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FileHelper } from '../../../../../../../utils-common/src/lib/components/file-helper/file-helper';
import { Router } from '@angular/router';
import {
  ProjectDto,
  ProjectTypeDto,
  ProjectArchitectDto,
  ProjectClientDto,
  ProjectsFacade,
  ProjectArchitectService,
  ProjectClientService,
} from '@hcworkspace/ecui/shared/projects/data-access';
import { InvitePersonsLogic } from './InvitePersonsLogic';
import { SearchPersonLogic } from './SearchPersonLogic';
import {
  TextInputLogic,
  UnitSearchProvider,
  TextInputLogicMode,
  NameSearchProvider,
  SuggestionSelection,
  NameSearchType,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import { DateTimeFormats, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { WizardHelper } from './WizardHelper';
import { TranslocoService } from '@ngneat/transloco';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'twineworkspace-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.scss'],
})
export class CreateProjectComponent implements OnInit, OnDestroy {
  name: TextInputLogic = new TextInputLogic();
  code: TextInputLogic = new TextInputLogic();
  locationLogic: TextInputLogic = new TextInputLogic();
  architectLogic: TextInputLogic = new TextInputLogic();
  clientNameLogic: TextInputLogic = new TextInputLogic();
  clientAddressLogic: TextInputLogic = new TextInputLogic();
  unitLogic: TextInputLogic = new TextInputLogic();
  unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
  unitEscapeKeyReverts = true;
  sizeLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  projectTypes: ProjectTypeDto[];
  selectedProjectType: ProjectTypeDto;
  connectLicenses: ConnectLicense[] = [];
  selectedLicense: ConnectLicense;
  architect: ProjectArchitectDto;
  client: ProjectClientDto;
  project: ProjectDto;
  projects: ProjectDto[] = [];
  accept = FileHelper.acceptImageExts;
  startDate = new Date(Date.now());
  creating = false;

  architectSearchProvider = new NameSearchProvider<ProjectArchitectDto>();
  clientSearchProvider = new NameSearchProvider<ProjectClientDto>();
  clientAddressSearchProvider = new NameSearchProvider<ProjectClientDto>();
  locationSearchProvider: UnitSearchProvider = new UnitSearchProvider();

  clientNameMaxLength: number = ProjectDto.constraints.clientName.maxLength;
  clientLocationMaxLength: number = ProjectDto.constraints.clientLocation.maxLength;
  architectNameMaxLength: number = ProjectDto.constraints.architectName.maxLength;
  locationMaxLength: number = ProjectDto.constraints.location.maxLength;
  sizeMaxLength: number = ProjectDto.constraints.size.maxLength;

  locationEscapeKeyReverts = true;

  private ngUnSubscribe = new Subject<void>();
  durationLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.Integer);

  // Creation steps from 1 to 2
  step = 1;

  //file upload
  private readonly _reader = new FileReader();
  // Keep image source in state
  imgSrc: string;

  // Image file for project thumbnail/image
  file: any;
  //maxLength: number = ProjectDto.constraints.size.maxLength;
  nameMaxLength: number = ProjectDto.constraints.name.maxLength;
  codeMaxLength: number = ProjectDto.constraints.code.maxLength;

  // these are element ids in the HTML that we reference for autocomplete
  autoCompleteIds = {
    location: 'location',
    architect: 'architect',
    clientName: 'clientName',
    clientAddress: 'clientAddress',
    units: 'units',
  };
  // architect, client name and client address special character validation
  restrictedSpecialCharacter: RegExp = /[/^|"<>{}\\]/;
  specialCharacterErrorCode = 'fieldMustBeSpecial3';
  specialCharacterErrorArgs = '/^{}\\"<>|';

  unSupportedFile = false;
  incrementBy = 12;
  durationMaxValue = 120;
  incrementalMaxValue = this.durationMaxValue + this.incrementBy;

  private addingArchitect = false;
  private addingClient = false;

  // Step 2 stuff of old TWINE
  // private projectInviteEnabled = false;
  readonly invitePersonsLogic = new InvitePersonsLogic(/*this.userSystems*/);
  private readonly searchPersonLogic = new SearchPersonLogic();
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    private projectsFacade: ProjectsFacade,
    private readonly unitRepository: UnitRepository,
    private readonly router: Router,
    public readonly dateTimeFormats: DateTimeFormats,
    private readonly architectClient: ProjectArchitectService,
    private readonly clientClient: ProjectClientService,
    private authFacade: MepAuthenticateFacade,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {
    this.name.validatorKey = () => WizardHelper.validateProjectNameKey(this.name);
    this.name.validatorBlur = () =>
      WizardHelper.validateProjectNameBlur(
        this.name,
        this.projects.map((p) => p.name)
      );
    this.locationLogic.validatorKey = () => WizardHelper.validateLocationKey(this.locationLogic);
    this.code.validateKey = () => WizardHelper.validateProjectCodeKey(this.code);
    this.durationLogic.validatorKey = () => false;
    //this.sizeLogic.validatorKey = () => this.validateProjectSizeKey();

    this.architectLogic.validatorKey = () => this.validateArchitectKey();
    this.architectLogic.validatorBlur = () => this.validateArchitectBlur();

    this.clientNameLogic.validatorKey = () => this.validateClientNameKey();
    this.clientNameLogic.validatorBlur = () => this.validateClientNameBlur();
    this.clientAddressLogic.validatorKey = () => this.validateClientAddressKey();

    this.unitLogic.showError = false;
    this.durationLogic.value = '12';
    this.durationLogic.numberMinimumValue = 1;
    this.durationLogic.numberMaximumValue = this.durationMaxValue;

    // When the image is loaded we will set it as source of our img tag
    this._reader.onloadend = () => (this.imgSrc = this.getSourceFromReader());
    this.locationEscapeKeyReverts = true;
    // this.locationLogic.showError = false;
    this.clientAddressLogic.showError = false;

    this.authFacade.sessionToken$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((data) => {
      if (data) {
        this.sessionToken = data;
        this.setEveryOne();
      }
    });
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  private sessionToken: any;

  dateValueChanged(event: Date) {
    this.startDate = event;
  }

  clickMinusEvent() {
    if (this.durationLogic.integerValue <= this.durationMaxValue) {
       this.durationLogic.errorCode = '';
    }
  }

  private setEveryOne() {
    if (this.sessionToken) {
      // TODO: Get users and roles in future
      //this.searchPersonLogic.init(this.members);

      this.invitePersonsLogic.setRoles([
        { id: 1, name: 'Owner', nameKey: 'Role_Name_ProjectOwner' },
        { id: 2, name: 'User', nameKey: 'Role_Name_TwineViewer' },
      ]);
      this.invitePersonsLogic.init(this.sessionToken);
    }
  }

  ngOnInit() {
    this.projectsFacade.allProjectTypes$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((projectTypes) => {
      if (!projectTypes.firstOrDefault((pt) => pt.name === '')) {
        const type: ProjectTypeDto = { name: '', id: '-1', isDeleted: false };
        projectTypes.splice(0, 0, type);
      }
      this.projectTypes = projectTypes;
    });

    this.projectsFacade.connectLicenses$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((licenses) => {
      if (licenses) {
        // Can't use clear() or bs-combo-box will miss changes
        this.connectLicenses = [];

        // Filter out expired ones
        licenses
          .filter((lic) => lic.maxProjects > 0)
          .sort((a, b) => b.maxProjects - a.maxProjects)
          .forEach((lic) => this.connectLicenses.push(ConnectLicense.fromDto(lic)));

        if (this.connectLicenses.length > 0) {
          this.selectedLicense = this.connectLicenses[0];
        }
      }
    });

    this.projectsFacade.createdProject$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((project) => {
      if (project) {
        this.router.navigate([`/projects/${project.id}`]);
      }
    });

    // this.unitsFacade.allUnitOfMeasureAndMetadata$.subscribe(units => {
    //   if (units?.uom) {
    //     this.unitSearchProvider.setItems(units.uom);
    //     this.unitSearchProvider.reloadSuggestions();

    //     const sqft = units.uom.firstOrDefault(u => u.unit === 'sqft');
    //     if (sqft) {
    //       this.unitLogic.value = sqft.unit;
    //     }
    //   }
    // });

    // this.unitsFacade.loadAllUnitOfMeasureAndMetadata();

    this.unitLogic.setInitialValue('');

    this.unitRepository.getUnits().subscribe((units) => {
      this.unitSearchProvider.setItems(units);
      this.unitSearchProvider.reloadSuggestions();
      if (units.find((unitWithCode) => unitWithCode.code == 'sqft')) this.unitLogic.setInitialValue('sqft');
    });

    this.projectsFacade.loadAll();
    this.projectsFacade.loadAllProjectTypes();
    this.projectsFacade.loadConnectLicenses();

    // Load architects
    this.architectClient.get().subscribe(
      (data) => {
        const architect = data as ProjectArchitectDto[];
        this.architectSearchProvider.setItems(architect);
        this.architectSearchProvider.reloadSuggestions();
      },
      (error) => console.log('Error getting architects', error)
    );

    // Load clients
    this.clientClient.get().subscribe(
      (data) => {
        const client = data as ProjectClientDto[];
        this.clientSearchProvider.setItems(client);
      },
      (error) => console.log('Error getting customer clients', error)
    );

    // MEPTW-2209
    this.projectsFacade.getCreateProjectError$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        this.creating = false;

        this.showSnackbar(
          this.translation.translate('projects.createProject.unableToCreateProject'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
        setTimeout(() => {
          this.router.navigate([`/projects`]);
        }, 1200);
      }
    });
  }

  languageChanged() {
    this.sizeLogic.localeChanged();
    this.durationLogic.localeChanged();
  }

  ngOnDestroy() {
    if (this.ngUnSubscribe) {
      this.ngUnSubscribe.next();
      this.ngUnSubscribe.complete();
      this.projectsFacade.clearProject();
      this.ngUnSubscribe = undefined;
      this.translationLanguageChanged.destroy();
    }
  }

  onSuggestionSelected(selected: SuggestionSelection) {
    const value = this.unitSearchProvider.getSelectedValue(selected);
    this.unitLogic.value = value;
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
          if (this.clientAddressLogic.hasValue) this.updateClientAddress(this.clientAddressLogic.value);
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

  private addUpdateArchitect(name: string) {
    // const nameof = <T>(name: keyof T) => name;
    // const create = WizardHelper.prepareAddUpdate(
    //   this,
    //   name,
    //   nameof<CreateProjectComponent>('architect'),
    //   this.architectSearchProvider
    // );

    let create = WizardHelper.None;
    if (this.architectSearchProvider.suggestions.length > 0) {
      const item = this.architectSearchProvider.findItem(name);

      if (!item) {
        create = WizardHelper.Create;
      }
    } else {
      create = WizardHelper.Create;
    }

    // TODO: Feedback
    if (create === WizardHelper.Create) {
      // Add new architect
      this.architect = new ProjectArchitectDto();
      this.architect.name = name;
      this.addingArchitect = true;

      this.architectClient.add(this.architect).subscribe(
        (data: ProjectArchitectDto) => {
          this.architect = data;
          this.architectSearchProvider.addItem(this.architect);
          this.architectSearchProvider.reloadSuggestions();
          this.addedArchitectClient(true, true);
        },
        (error) => {
          this.addedArchitectClient(true, false);
          console.log(`Error adding architect: ${name}`, error);
        }
      );
    }
    // Architect update not needed for now in project creation.
    // else if (create === WizardHelper.Update) {
    //   // Update name of existing architect

    //   const patch = new JsonPatch();
    //   if (name) {
    //     patch.replace('/name', name);
    //   }

    //   if (patch.items.length > 0) {
    //     this.architectClient
    //       .update(Object.throwIfUndefined(this.architect.id), patch)
    //       .subscribe(
    //         () => this.architectSearchProvider.reloadSuggestions(),
    //         error => console.log(`Error updating name for architect: ${this.architect.id}`, error)
    //       );
    //   }
    // }
  }

  private addedArchitectClient(isArch: boolean, success: boolean) {
    if (isArch) {
      this.addingArchitect = false;
    } else {
      this.addingClient = false;
    }
    // Resume project creation if applicable
    if (this.creating && !this.addingArchitect && !this.addingClient) {
      if (success) {
        this.createProject();
      } else {
        this.creating = false;
      }
    }
  }

  private addUpdateClient(name: string) {
    // const nameof = <T>(name: keyof T) => name;
    // const create = WizardHelper.prepareAddUpdate(
    //   this,
    //   name,
    //   nameof<CreateProjectComponent>('client'),
    //   this.clientSearchProvider
    // );

    let create = WizardHelper.None;
    if (this.clientSearchProvider.suggestions.length > 0) {
      const item = this.clientSearchProvider.findItem(name);

      if (!item) {
        create = WizardHelper.Create;
      }
    } else {
      create = WizardHelper.Create;
    }

    // TODO: Feedback
    if (create === WizardHelper.Create) {
      // Add new client
      this.client = new ProjectClientDto();
      this.client.name = name;
      this.addingClient = true;

      this.clientClient.add(this.client).subscribe(
        (data: ProjectClientDto) => {
          this.client = data;
          this.clientSearchProvider.addItem(this.client);
          this.clientSearchProvider.reloadSuggestions();
          this.addedArchitectClient(false, true);
        },
        (error) => {
          this.addedArchitectClient(false, false);
          console.log(`Error adding customer's client: ${name}`, error);
        }
      );
    }
    // Client name update not needed for now in project creation.
    // else if (create === 1) {
    //   const patch = new JsonPatch();
    //   if (name) {
    //     patch.replace('/name', name);
    //   }

    //   if (patch.items.length > 0) {
    //     // Update name of existing client name
    //     this.clientClient
    //       .update(Object.throwIfUndefined(this.client.id), patch)
    //       .subscribe(
    //         () => this.clientSearchProvider.reloadSuggestions(),
    //         error => console.log(`Error updating name for customer's client: ${this.client.id}`, error)
    //       );
    //   }
    // }
  }

  private updateClientAddress(address: string) {
    const patch = new JsonPatch();
    if (address) {
      patch.replace('/address', address);
    }
    if (patch.items.length > 0) {
      this.clientClient.update(Object.throwIfUndefined(this.client.id), patch).subscribe(
        () => {},
        (error) => console.log(`Error updating address for client '${this.client.name}'`, error)
      );
    }
  }

  private getSourceFromReader(): string {
    if (typeof this._reader.result === 'string') return Object.throwIfUndefined<string>(this._reader.result);

    return '';
  }

  get toolTipProjectName() {
    return this.name.hasValue ? this.name.value : '';
  }

  get currentStepIsLast(): boolean {
    return this.step === 2;
  }

  get currentStepIsFirst(): boolean {
    return this.step === 1;
  }

  get disabled() {
    switch (this.step) {
      case 1:
        return !this.name.hasValue || this.name.hasError || this.code.hasError;
      default:
        return (
          this.locationLogic.hasError ||
          this.architectLogic.hasError ||
          this.sizeLogic.hasError ||
          this.clientAddressLogic.hasError ||
          this.clientNameLogic.hasError ||
          this.unitLogic.hasError ||
          this.durationLogic.hasError
        );
    }
  }

  next() {
    const oldStep = this.step;
    if (this.step < 2) {
      ++this.step;
    }

    if (this.step === oldStep) {
      if (this.addingArchitect || this.addingClient) {
        // Show busy
        this.creating = true;
      } else {
        // Create if not adding architect or client
        this.createProject();
      }
    }
  }

  previous() {
    --this.step;
  }

  // any for UT
  setFile(event: any) {
    this.setImageFile(event);
    if (this.file) {
      // Load image as a base64 encoded URI
      this._reader.readAsDataURL(this.file);
    }
  }

  onDragOver(event: DragEvent) {
    event.dataTransfer.dropEffect = 'copy';
    event.preventDefault();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (FileHelper.isImageFile(file.name)) {
      this.file = file;
      this._reader.readAsDataURL(this.file);
      this.unSupportedFile = false;
    } else {
      this.unSupportedFile = true;
    }
  }

  fileBrowse() {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (!this.file) {
      fileInput.click();
    }
  }

  fileRemove() {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (this.file) {
      // Remove file from input and state
      fileInput.value = '';
      this.imgSrc = '';
      this.file = null;
    }
  }

  // any for UT
  setImageFile(event: any) {
    const files = event.target.files;
    if (!files || files.length < 1) {
      this.file = null;
      return;
    }

    const file = files[0];
    if (FileHelper.isImageFile(file.name)) {
      this.file = file;
      this.unSupportedFile = false;
    } else {
      this.unSupportedFile = true;
    }
  }

  projectTypeChanged(key: string) {
    if (key === undefined) return;
    const projectType = this.projectTypes.find((x) => x.id === key);
    if (projectType) {
      this.selectedProjectType = projectType;
    }
  }

  licenseChanged(key: string) {
    if (key === undefined) return;
    const license = this.connectLicenses.find((x) => x.id === key);
    if (license) {
      this.selectedLicense = license;
    }
  }

  /*validateNameKey(): boolean {
    if (this.name.value.length > ProjectDto.constraints.name.maxLength) {
      this.name.errorCode = 'fieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: ProjectDto.constraints.name.maxLength };
      return false;
    } else if (this.name.value.match(/[/:*?"<>|\\]/)) {
      this.name.errorCode = 'fieldMustBeSpecial3';
      this.name.errorArgs = { fieldName: 'Project Name', specialChar: '/:*?' + '"' + '<>|\\' };
      return false;
    } else if (this.name.value.endsWith('.')) {
      this.name.errorCode = 'fieldEndsWithDot';
      this.name.errorArgs = { fieldName: 'Project Name', specialChar: '.' };
      return false;
    }
    this.name.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.name.hasValue || this.name.value.trim() === '') {
      this.name.errorCode = 'fieldIsRequired';
      return false;
    }
    if (this.name.dirty && this.name.value !== undefined) {
      const trim = this.name.value.trim();
      // trim = trim.replace(/ +/g, " ");
      if (this.name.value !== trim) this.name.value = trim;

      if (this.name.value.length > ProjectDto.constraints.name.maxLength) {
        this.name.errorCode = 'fieldMustBeFewerChars';
        this.name.errorArgs = { maxLength: ProjectDto.constraints.name.maxLength };
        return false;
      }

      if (this.name.value.length > 0 && this.name.value.length < ProjectDto.constraints.name.minLength) {
        this.name.errorCode = 'fieldMustBeMoreChars';
        this.name.errorArgs = { minLength: ProjectDto.constraints.name.minLength };
        return false;
      }

      if (this.name.value.match(/[/:*?"<>|\\]/)) {
        this.name.errorCode = 'fieldMustBeSpecial3';
        this.name.errorArgs = { fieldName: 'Project Name', specialChar: '/:*?' + '"' + '<>|\\' };
        return false;
      }

      if (this.name.value.endsWith('.')) {
        this.name.errorCode = 'fieldEndsWithDot';
        this.name.errorArgs = { fieldName: 'Project Name', specialChar: '.' };
        return false;
      }

      if (this.name.hasError) return false;
    }

    if (this.projects && this.name.dirty) {
      const nameInUse = this.projects.any(p => p.name.toLowerCase() === this.name.value.toLowerCase());
      this.name.errorCode = nameInUse ? 'projectNameAlreadyExists' : '';
    }
    return true;
  }*/

  /*validateCodeKey(): boolean {
    if (this.code.value.length > ProjectDto.constraints.code.maxLength) {
      this.code.errorCode = 'fieldMustBeFewerChars';
      this.code.errorArgs = { maxLength: ProjectDto.constraints.code.maxLength };
      return false;
    } else if (this.code.value.match(/[/^|"<>{}\\]/)) {
      this.code.errorCode = 'fieldMustBeSpecial3';
      this.code.errorArgs = { fieldName: 'Project Code', specialChar: '/^{}\\' + '"' + '<>|' };
      return false;
    }

    this.code.errorCode = '';
    return true;
  }*/

  //validateProjectSizeKey(): boolean {
  //  return EstimateValidator.validateProjectSizeKey(this.sizeLogic, ProjectDto.constraints.size.maxLength);
  //}

  /*validateLocationKey(): boolean {
    if (this.locationLogic.value?.length > ProjectDto.constraints.location.maxLength) {
      this.locationLogic.errorCode = 'fieldMustBeFewerChars';
      this.locationLogic.errorArgs = { maxLength: ProjectDto.constraints.location.maxLength };
      return false;
    }

    this.locationLogic.errorCode = '';
    return true;
  }*/

  validateArchitect(event: boolean) {
    if (!event) {
      this.validateArchitectBlur();
    }
  }

  validateClient(event: boolean) {
    if (!event) {
      this.validateClientNameBlur();
    }
  }

  createProject() {
    this.creating = true;

    // Use form to post data
    const formData = new FormData();

    // Step 1
    formData.append('name', this.name.value.trim());
    if (this.file) {
      formData.append('file', this.file, this.file.name);
    }
    if (this.code.hasValue) {
      formData.append('code', this.code.value);
    }
    if (this.selectedProjectType && this.selectedProjectType.id) {
      formData.append('projectTypeId', this.selectedProjectType.id);
    }
    if (this.selectedLicense && this.selectedLicense.id) {
      formData.append('licenseId', this.selectedLicense.id);
    }

    // Step 1.5: Invitations
    if (this.invitePersonsLogic.listedPersons.length > 1) {
      // TODO: Use when members ready
      //this.invitePersonsLogic.mergePersons();

      let invites = '';
      // Emails separated by comma
      for (let i = 1; i < this.invitePersonsLogic.listedPersons.length; i++) {
        if (i > 1) invites += ',';
        invites += this.invitePersonsLogic.listedPersons[i].email;
      }
      formData.append('invitations', invites);
    }

    // Step 2
    if (this.locationLogic.hasValue) {
      formData.append('location', this.locationLogic.value);
    }
    if (this.architect && this.architect.id) {
      formData.append('projectArchitectId', this.architect.id);
    }
    if (this.startDate) {
      // Must convert JS Date to JSON or C# DateTimeOffset fails to parse
      formData.append('startDate', this.startDate.toJSON());
    }
    if (this.durationLogic.hasValue) {
      formData.append('duration', this.durationLogic.floatingPointValue.toString());
    }
    if (this.client && this.client.id) {
      formData.append('projectClientId', this.client.id);
    }
    if (this.sizeLogic.hasValue) {
      formData.append('size', this.sizeLogic.floatingPointValue.toString());
    }
    if (this.unitLogic && this.unitLogic.value) {
      formData.append('unit', this.unitLogic.value);
    }

    this.projectsFacade.createProject(formData);
  }

  // Location
  onLocationSelected(locationSelected: SuggestionSelection) {
    const value = this.locationSearchProvider.getSelectedValue(locationSelected);
    this.locationLogic.value = value;
  }

  // Architect
  onArchitectSelected(architectSelected: SuggestionSelection) {
    this.architect = (architectSelected.suggestion as NameSearchType<ProjectArchitectDto>).getValue();
    this.architectLogic.value = Object.throwIfUndefined(this.architect.name);
  }

  // Client name
  onClientNameSelected(clientNameSelected: SuggestionSelection) {
    this.client = (clientNameSelected.suggestion as NameSearchType<ProjectClientDto>).getValue();
    this.clientNameLogic.value = Object.throwIfUndefined(this.client.name);
    this.clientAddressLogic.value = this.client.address ? this.client.address : '';
  }

  // Make sure client is valid
  onClientAddress(selected: SuggestionSelection) {
    if (selected.sender === this.autoCompleteIds.clientAddress && this.client) {
      const address = selected.suggestion.getValue();
      this.clientAddressLogic.value = address;
      this.updateClientAddress(address);
    }
  }

  validateArchitectKey(): boolean {
    return WizardHelper.validateAddressNameKey(this.architectLogic, ProjectArchitectDto.constraints.name.maxLength);
  }

  validateArchitectBlur(): boolean {
    return WizardHelper.validateLength(
      this.architectLogic,
      ProjectArchitectDto.constraints.name.minLength,
      ProjectArchitectDto.constraints.name.maxLength
    );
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
    return WizardHelper.validateLength(
      this.clientNameLogic,
      ProjectClientDto.constraints.name.minLength,
      ProjectClientDto.constraints.name.maxLength
    );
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
  // Snackbar stuff
  public showSnackbar(messageId: string, actionType: SnackbarEntryActionType, messageType: SnackbarEntryMessageType) {
    this._snackbarService.show('Create Project', messageType, messageId, actionType);
  }
}

export class ConnectLicense {
  constructor(public id: string, public name: string, public maxProjects: number = 0) {}

  static fromDto(dto: any): ConnectLicense {
    const me = new ConnectLicense(dto.id, dto.orgName);
    me.maxProjects = dto.maxProjects;
    return me;
  }
}
