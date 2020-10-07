import { ElementRef } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';

import { CreateCustomItemComponent } from './create-custom-item.component';

describe('CreateCustomItemComponent', () => {
  let component: CreateCustomItemComponent;
  let fixture: ComponentFixture<CreateCustomItemComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate() { },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  const itemManagerFacadeStub: ItemManagerFacade = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    selectedItemFilter$: of({}),
    selectedItemFilters$: of([]),
    partList$: of([]),
    selectedId$: of(),
    activeArea$: of({}),
    selectCachedCreateCustomItemFormData$: of({}),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
    loadItemList() {},
    setHeader(header: string) {},
    setBreadcrumbs(breadcrumbs: string) { },
    openCreateCustomItemModal: () =>{},
    closeCreateCustomItemModal: () =>{},
    updateCreateItemFormState: () => {},
  };

  const applicationSettingsApiService: ApplicationSettingsApiService = <any> {
    isSwissRegion$ : of(),
    isEUContent$: of(),
    companyIndustry$: of()
  };

  const formBuilderStub: FormBuilder = <any> {
    group: () => {},
    reset: () => {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateCustomItemComponent ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: ApplicationSettingsApiService, useFactory: () => applicationSettingsApiService },
        { provide: FormBuilder, useFactory: () => formBuilderStub },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateCustomItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closePanel() should call closeCreateCustomItemModal() method on the item manager facade', () => {
    const itemManagerFacade = TestBed.inject(ItemManagerFacade);
    const itemManagerFacadeSpy = spyOn(itemManagerFacade, 'closeCreateCustomItemModal');

    component.closePanel();
    fixture.detectChanges();
    expect(itemManagerFacadeSpy).toHaveBeenCalled();
  });

  it('should set isFormSubmitted to true on onFormSubmit', () => {
    component.isFormSubmitted = false;
    component.onFormSubmit({});
    
    fixture.detectChanges();

    expect(component.isFormSubmitted).toBeTruthy();
  });

  it('should set isFormSubmitted to false on clearForm', () => {
    component.isFormSubmitted = true;
    component.customItemForm = new FormBuilder().group({});
    component.txtItemDescription = {nativeElement: {focus: function(){}}};
    component.clearForm();
    
    fixture.detectChanges();

    expect(component.isFormSubmitted).toBeFalsy();
  });

  it('should focus txtItemDescription on onOpen', () => {
    component.txtItemDescription = {nativeElement: {focus: function(){}}};
    let focusSpy = spyOn(component.txtItemDescription.nativeElement, "focus");
    
    fixture.detectChanges();

    component.onOpen();

    expect(focusSpy).toHaveBeenCalled();
  });

  it('should call updateCreateItemFormState on onChange', () => {
    component.customItemForm = new FormBuilder().group({
      description: "description"
    });
    let updateSpy = spyOn(itemManagerFacadeStub, "updateCreateItemFormState");
    
    fixture.detectChanges();

    component.onChange({});

    expect(updateSpy).toHaveBeenCalled();
  });

  it('should get null if description is undefined', () => {
    component.customItemForm = new FormBuilder().group({});
    
    fixture.detectChanges();

    expect(component.description).toBeNull();
  });

  it('should get description if description is defined', () => {
    component.customItemForm = new FormBuilder().group({
      description: "description"
    });
    
    fixture.detectChanges();

    expect(component.description).toBe(component.customItemForm.get("description"));
  });
});
