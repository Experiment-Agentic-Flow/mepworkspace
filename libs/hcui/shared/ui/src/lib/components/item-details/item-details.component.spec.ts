import { FormBuilder } from '@angular/forms';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDetailsComponent } from './item-details.component';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ItemDetailsComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ItemDetailsComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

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

        component.form = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: '',
          sizeThree: ''
        });

        spyOn(component, 'setSizeFieldsDisabled');

        component.resetSize('sizeOne');

        expect(component.form.controls['sizeOne'].value).toBeFalsy();
        expect(component.setSizeFieldsDisabled).toHaveBeenCalled();
      });

      it('setSizeFieldsDisabled should disable sizeTwo and sizeThree controls if sizeOne has no value', () => {
        const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
        const component: ItemDetailsComponent = fixture.componentInstance;

        component.form = new FormBuilder().group({
          sizeOne: '',
          sizeTwo: '',
          sizeThree: ''
        });

        component.setSizeFieldsDisabled();

        expect(component.form.controls['sizeTwo'].disabled).toBeTruthy();
        expect(component.form.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo has no value', () => {
        const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
        const component: ItemDetailsComponent = fixture.componentInstance;

        component.form = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: '',
          sizeThree: ''
        });

        component.setSizeFieldsDisabled();

        expect(component.form.controls['sizeTwo'].disabled).toBeFalsy();
        expect(component.form.controls['sizeThree'].disabled).toBeTruthy();
      });
    });

    it('setSizeFieldsDisabled should enable sizeTwo control if sizeOne has a value', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeOne: 'test',
        sizeTwo: '',
        sizeThree: ''
      });

      component.form.controls['sizeTwo'].disable();
      component.form.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.form.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should enable sizeTwo and sizeThree control if sizeOne and sizeTwo have values', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeOne: 'test',
        sizeTwo: 'test also',
        sizeThree: ''
      });

      component.form.controls['sizeTwo'].disable();
      component.form.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeTwo'].disabled).toBeFalsy();
      expect(component.form.controls['sizeThree'].disabled).toBeFalsy();
    });

    it('setSizeFieldsDisabled should disable sizeTwo control if sizeOne is undefined', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeTwo: '',
        sizeThree: ''
      });

      component.form.controls['sizeTwo'].disable();
      component.form.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeTwo'].disabled).toBeTruthy();
      expect(component.form.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should do nothing if sizeOne and sizeTwo are undefined', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeThree: ''
      });

      component.form.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo is undefined', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeOne: 'test',
        sizeThree: ''
      });

      component.form.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeOne'].disabled).toBeFalsy();
      expect(component.form.controls['sizeThree'].disabled).toBeTruthy();
    });

    //This should never happen, but adding a test for the sake of code coverage
    it('setSizeFieldsDisabled should disable sizeThree control if sizeOne is undefined and sizeTwo has a value', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeTwo: 'test',
        sizeThree: ''
      });

      component.form.controls['sizeThree'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeTwo'].disabled).toBeTruthy();
      expect(component.form.controls['sizeThree'].disabled).toBeTruthy();
    });

    it('setSizeFieldsDisabled should do nothing if sizeThree is undefined and sizeOne has a value and sizeTwo does not', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeOne: 'test',
        sizeTwo: '',
      });

      component.form.controls['sizeTwo'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeOne'].disabled).toBeFalsy();
      expect(component.form.controls['sizeTwo'].disabled).toBeFalsy();
    });

    it('setSizeFieldsDisabled should do nothing if sizeThree is undefined and sizeOne and sizeTwo have values', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        sizeOne: 'test',
        sizeTwo: 'test also',
      });

      component.form.controls['sizeTwo'].disable();

      component.setSizeFieldsDisabled();

      expect(component.form.controls['sizeOne'].disabled).toBeFalsy();
      expect(component.form.controls['sizeTwo'].disabled).toBeFalsy();
    });

    it('material input field and clear button should not be visible when showFieldAsDropdown is true', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;
      component.showFieldAsDropdown = true;

      const materialInput = fixture.debugElement.query(By.css('#materialInput'));
      const btnClearMaterialInput = fixture.debugElement.query(By.css('#btnClearMaterialInput'));
      expect(materialInput).toBeNull();
      expect(btnClearMaterialInput).toBeNull();
    });

    it('itemType input field and clear button should not be visible when showFieldAsDropdown is true', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;
      component.showFieldAsDropdown = true;

      const itemTypeInput = fixture.debugElement.query(By.css('#itemTypeInput'));
      const btnClearItemTypeInput = fixture.debugElement.query(By.css('#btnClearItemTypeInput'));
      expect(itemTypeInput).toBeNull();
      expect(btnClearItemTypeInput).toBeNull();
    });

    it('manufacturer input field and clear button should not be visible when showFieldAsDropdown is true', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;

      component.showFieldAsDropdown = true;

      const manufacturerInput = fixture.debugElement.query(By.css('#manufacturerInput'));
      const btnClearManufacturerInput = fixture.debugElement.query(By.css('#btnClearManufacturerInput'));

      expect(manufacturerInput).toBeNull();
      expect(btnClearManufacturerInput).toBeNull();
    });

    it('material input field and clear button should be visible when showFieldAsDropdown is false', () => {
      const fixture = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;
      component.showFieldAsDropdown = false;

      component.form = new FormBuilder().group({
        material: 'test',
      });
      fixture.detectChanges();

      const materialInput = fixture.debugElement.query(By.css('#materialInput'));
      const btnClearMaterialInput = fixture.debugElement.query(By.css('#btnClearMaterialInput'));

      expect(materialInput).not.toBeNull();
      expect(btnClearMaterialInput).not.toBeNull();
    });

    it('itemType input field and clear button should be visible when showFieldAsDropdown is false', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;
      component.showFieldAsDropdown = false;

      component.form = new FormBuilder().group({
        itemType: 'test',
      });
      fixture.detectChanges();

      const itemTypeInput = fixture.debugElement.query(By.css('#itemTypeInput'));
      const btnClearItemTypeInput = fixture.debugElement.query(By.css('#btnClearItemTypeInput'));
      expect(itemTypeInput).not.toBeNull();
      expect(btnClearItemTypeInput).not.toBeNull();
    });

    it('manufacturer input field and clear button should be visible when showFieldAsDropdown is false', () => {
      const fixture: ComponentFixture<ItemDetailsComponent> = TestBed.createComponent(ItemDetailsComponent);
      const component: ItemDetailsComponent = fixture.componentInstance;
      component.showFieldAsDropdown = false;

      component.form = new FormBuilder().group({
        manufacturer: 'test',
      });
      fixture.detectChanges();

      const manufacturerInput = fixture.debugElement.query(By.css('#manufacturerInput'));
      const btnClearManufacturerInput = fixture.debugElement.query(By.css('#btnClearManufacturerInput'));
      expect(manufacturerInput).not.toBeNull();
      expect(btnClearManufacturerInput).not.toBeNull();
    });
  });
});
