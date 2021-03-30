import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemCatalogDescriptionComponent } from './item-catalog-description.component';

describe('ItemCatalogDescriptionComponent', () => {
  const mockTxtItemDescription = { // Mocking input element from within ng-template which the test bed is having trouble accessing
    nativeElement: {
      focus: () => {}
    }
  };
  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder(); 

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ ItemCatalogDescriptionComponent ],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder }
      ]
    })
    .compileComponents();
  });

  describe('Post-Constructor tests', () => {
    it('should create', () => {
      const fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
      const component: ItemCatalogDescriptionComponent = fixture.componentInstance;
      component.txtItemDescription = mockTxtItemDescription;
      expect(component).toBeTruthy();
    });

    it('should get description if description is defined', () => {
      const fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
      const component: ItemCatalogDescriptionComponent = fixture.componentInstance;
      component.txtItemDescription = mockTxtItemDescription;
      component.form = new FormBuilder().group({
        description: 'description'
      });

      fixture.detectChanges();

      expect(component.description).toBe(component.form.get('description'));
    });

    it('should get catalogNumber if catalogNumber is defined', () => {
      const fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
      const component: ItemCatalogDescriptionComponent = fixture.componentInstance;
      component.txtItemDescription = mockTxtItemDescription;
      component.form = new FormBuilder().group({
        description: '',
        catalogNumber: 'catalogNumber'
      });

      fixture.detectChanges();

      expect(component.catalogNumber).toBe(component.form.get('catalogNumber'));
    });

    it('should return null if cannot find catalogNumber', () => {
      const fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
      const component: ItemCatalogDescriptionComponent = fixture.componentInstance;

      component.txtItemDescription = mockTxtItemDescription;

      component.form = new FormBuilder().group({});
      expect(component.catalogNumber).toBeNull();
    });

    it('should return null if cannot find description', () => {
      const fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
      const component: ItemCatalogDescriptionComponent = fixture.componentInstance;

      component.txtItemDescription = mockTxtItemDescription;

      component.form = new FormBuilder().group({});
      expect(component.description).toBeNull();
    });

    it('should check if catalogNumber is an optional field', () => {
      const fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
      const component: ItemCatalogDescriptionComponent = fixture.componentInstance;
      component.txtItemDescription = mockTxtItemDescription;
      component.isFormSubmitted = false;
      component.form = new FormBuilder().group({
        description: '',
        catalogNumber: '', 
      });
  
      fixture.detectChanges();
      const catalogNumberField = fixture.debugElement.query(By.css('#txtCatalogNumber')).nativeNode;
      
      expect(catalogNumberField.required).toBeFalsy();
    });
  });
});
