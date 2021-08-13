import {ComponentFixture, fakeAsync, flush, TestBed, waitForAsync} from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemCatalogDescriptionComponent } from './item-catalog-description.component';
import { Directive, Input } from '@angular/core';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('ItemCatalogDescriptionComponent', () => {
  let component: ItemCatalogDescriptionComponent;
  let fixture: ComponentFixture<ItemCatalogDescriptionComponent>;

  const mockTxtItemDescription = { // Mocking input element from within ng-template which the test bed is having trouble accessing
    nativeElement: {
      focus: () => {}
    }
  };
  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(waitForAsync(() => {
    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['ro-ro'],
        defaultLang: 'ro-ro',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ ItemCatalogDescriptionComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemCatalogDescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => {
    fixture.destroy();
  }, 0)

  describe('Post-Constructor tests', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should get description if description is defined', fakeAsync(() => {
      component.form = new FormBuilder().group({
        description: 'description'
      });

      fixture.detectChanges();

      flush();

      expect(component.description).toBe(component.form.get('description'));
    }));

    it('should get catalogNumber if catalogNumber is defined',  fakeAsync(() => {
      component.form = new FormBuilder().group({
        catalogNumber: 'catalogNumber'
      });

      fixture.detectChanges();
      flush();
      expect(component.catalogNumber).toBe(component.form.get('catalogNumber'));
    }));

    it('should return null if cannot find catalogNumber', fakeAsync(() => {
      // component.txtItemDescription = mockTxtItemDescription;
      flush();
      component.form = new FormBuilder().group({});
      expect(component.catalogNumber).toBeNull();
    }));

    it('should return null if cannot find description', fakeAsync(() => {
      flush();
      component.form = new FormBuilder().group({});
      expect(component.description).toBeNull();
    }));

    it('should emit itemDescriptionChanged on handleItemDescriptionChanged()', fakeAsync(() =>{
      spyOn(component.itemDescriptionChanged, 'emit');

      component.handleItemDescriptionChanged(<any> { target: { value: 'item'}});
      fixture.detectChanges();

      flush();

      expect(component.itemDescriptionChanged.emit).toHaveBeenCalled();
    }));

    // it('should check if catalogNumber is an optional field', () => {
    //   const _fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
    //   const _component: ItemCatalogDescriptionComponent = _fixture.componentInstance;
    //   _component.txtItemDescription = mockTxtItemDescription;
    //   _component.isFormSubmitted = false;
    //   _component.form = new FormBuilder().group({
    //     description: '',
    //     catalogNumber: '',
    //   });
    //
    //   _fixture.detectChanges();
    //   const catalogNumberField = _fixture.debugElement.query(By.css('#txtCatalogNumber')).nativeNode;
    //
    //   expect(catalogNumberField.required).toBeFalsy();
    // });
  });
});
