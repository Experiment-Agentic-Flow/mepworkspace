import { FormBuilder } from '@angular/forms';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDetailsComponent } from './item-details.component';

describe('ItemCatalogDetailsComponent', () => {
  let component: ItemDetailsComponent;
  let fixture: ComponentFixture<ItemDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ItemDetailsComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Post-Constructor tests', () => {
    it('should create', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;
      expect(component).toBeTruthy();
    });

    describe('size fields', () => {
      it('resetSize() should reset size field by id and call setSizeFieldsDisabled()', () => {
        const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
        const component: ItemDetailsComponent = fixture.componentInstance;

        component.parentForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: '',
          sizeThree: ''
        });

        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSize('sizeOne');

        expect(component.parentForm.controls['sizeOne'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('setSizeFieldsDisabled should disable sizeTwo and sizeThree controls if sizeOne has no value', () => {
        const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
        const component: ItemDetailsComponent = fixture.componentInstance;

        component.parentForm = new FormBuilder().group({
          sizeOne: '',
          sizeTwo: '',
          sizeThree: ''
        });

        component.setSizeFieldsDisabled();

        expect(component.parentForm.controls['sizeTwo'].disabled).toBeTruthy();
        expect(component.parentForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo has no value', () => {
        const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
        const component: ItemDetailsComponent = fixture.componentInstance;

        component.parentForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: '',
          sizeThree: ''
        });

        component.setSizeFieldsDisabled();

        expect(component.parentForm.controls['sizeTwo'].disabled).toBeFalsy();
        expect(component.parentForm.controls['sizeThree'].disabled).toBeTruthy();
      });
    });

    it('setSizeFieldsDisabled should enable sizeTwo control if sizeOne has a value', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.parentForm = new FormBuilder().group({
        sizeOne: 'test',
        sizeTwo: '',
        sizeThree: ''
      });

      component.parentForm.controls['sizeTwo'].disable();
      component.parentForm.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.parentForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.parentForm.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should enable sizeTwo and sizeThree control if sizeOne and sizeTwo have values', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.parentForm = new FormBuilder().group({
        sizeOne: 'test',
        sizeTwo: 'test also',
        sizeThree: ''
      });

      component.parentForm.controls['sizeTwo'].disable();
      component.parentForm.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.parentForm.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.parentForm.controls['sizeThree'].disabled).toBeFalsy();
    });
  });
});
