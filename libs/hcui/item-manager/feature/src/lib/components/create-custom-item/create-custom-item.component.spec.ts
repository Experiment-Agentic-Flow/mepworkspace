import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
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
  };

  const applicationSettingsApiService: ApplicationSettingsApiService = <any> {
    isSwissRegion$ : of(),
    isEUContent$: of(),
    companyIndustry$: of()
  };

  const formBuilderStub: FormBuilder = <any> {
    group: () => {}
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
});
