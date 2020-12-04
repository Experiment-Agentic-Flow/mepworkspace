import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { CustomItemDescriptionComponent } from './custom-item-description.component';

describe('CustomItemDescriptionComponent', () => {
  let component: CustomItemDescriptionComponent;
  let fixture: ComponentFixture<CustomItemDescriptionComponent>;

  const mockTxtItemDescription = { // Mocking input element from within ng-template which the test bed is having trouble accessing
    nativeElement: {
      focus: () => {}
    }
  };
  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomItemDescriptionComponent ],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomItemDescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Post-Constructor tests', () => {
    it('should create', () => {
      const fixture: ComponentFixture<CustomItemDescriptionComponent> = TestBed.createComponent(CustomItemDescriptionComponent);
      const component: CustomItemDescriptionComponent = fixture.componentInstance;
      component.txtItemDescription = mockTxtItemDescription;
      expect(component).toBeTruthy();
    });

    it('should get description if description is defined', () => {
      const fixture: ComponentFixture<CustomItemDescriptionComponent> = TestBed.createComponent(CustomItemDescriptionComponent);
      const component: CustomItemDescriptionComponent = fixture.componentInstance;
      component.txtItemDescription = mockTxtItemDescription;
      component.customItemForm = new FormBuilder().group({
        description: 'description'
      });

      fixture.detectChanges();

      expect(component.description).toBe(component.customItemForm.get('description'));
    });

    it('should get catalogNumber if catalogNumber is defined', () => {
      const fixture: ComponentFixture<CustomItemDescriptionComponent> = TestBed.createComponent(CustomItemDescriptionComponent);
      const component: CustomItemDescriptionComponent = fixture.componentInstance;
      component.txtItemDescription = mockTxtItemDescription;
      component.customItemForm = new FormBuilder().group({
        catalogNumber: 'catalogNumber'
      });

      fixture.detectChanges();

      expect(component.catalogNumber).toBe(component.customItemForm.get('catalogNumber'));
    });

    it('should return null if cannot find catalogNumber', () => {
      const fixture: ComponentFixture<CustomItemDescriptionComponent> = TestBed.createComponent(CustomItemDescriptionComponent);
      const component: CustomItemDescriptionComponent = fixture.componentInstance;

      component.txtItemDescription = mockTxtItemDescription;

      component.customItemForm = new FormBuilder().group({});
      expect(component.catalogNumber).toBeNull();
    });

    it('should return null if cannot find description', () => {
      const fixture: ComponentFixture<CustomItemDescriptionComponent> = TestBed.createComponent(CustomItemDescriptionComponent);
      const component: CustomItemDescriptionComponent = fixture.componentInstance;

      component.txtItemDescription = mockTxtItemDescription;

      component.customItemForm = new FormBuilder().group({});
      expect(component.description).toBeNull();
    });
  });
});
