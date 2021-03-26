import { ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { ItemCatalogDescriptionComponent } from './item-catalog-description.component';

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
    TestBed.configureTestingModule({
      declarations: [ ItemCatalogDescriptionComponent ],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemCatalogDescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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

    it('should emit itemDescriptionChanged on handleItemDescriptionChanged()', () =>{
      const fixture: ComponentFixture<ItemCatalogDescriptionComponent> = TestBed.createComponent(ItemCatalogDescriptionComponent);
      const component: ItemCatalogDescriptionComponent = fixture.componentInstance;

      spyOn(component.itemDescriptionChanged, 'emit');

      component.handleItemDescriptionChanged(<any> { target: { value: 'item'}});
      fixture.detectChanges();
      expect(component.itemDescriptionChanged.emit).toHaveBeenCalled();
    })
  });
});
