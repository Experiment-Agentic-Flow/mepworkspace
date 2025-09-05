import { ComponentFixture, fakeAsync, flush, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ItemCatalogDescriptionComponent } from './item-catalog-description.component';

describe('ItemCatalogDescriptionComponent', () => {
  let component: ItemCatalogDescriptionComponent;
  let fixture: ComponentFixture<ItemCatalogDescriptionComponent>;

  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        CommonModule,
        ReactiveFormsModule
      ],
      declarations: [ItemCatalogDescriptionComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemCatalogDescriptionComponent);
    component = fixture.componentInstance;
    component.form = new FormBuilder().group({
      description: 'description',
      catalogNumber: 'catalogNumber',
    });
  });
  afterEach(() => {
    fixture.destroy();
  }, 0);

  describe('Post-Constructor tests', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should get description if description is defined', fakeAsync(() => {
      fixture.detectChanges();

      flush();

      expect(component.description).toBe(component.form.get('description'));
    }));

    it('should get catalogNumber if catalogNumber is defined', fakeAsync(() => {
      fixture.detectChanges();
      flush();
      expect(component.catalogNumber).toBe(component.form.get('catalogNumber'));
    }));

    it('should return null if cannot find catalogNumber', fakeAsync(() => {
      flush();
      component.form = new FormBuilder().group({});
      expect(component.catalogNumber).toBeNull();
    }));

    it('should return null if cannot find description', fakeAsync(() => {
      flush();
      component.form = new FormBuilder().group({});
      expect(component.description).toBeNull();
    }));

    it('should emit itemDescriptionChanged on handleItemDescriptionChanged()', fakeAsync(() => {
      jest.spyOn(component.itemDescriptionChanged, 'emit');

      component.handleItemDescriptionChanged(<any>{ target: { value: 'item' } });
      fixture.detectChanges();

      flush();

      expect(component.itemDescriptionChanged.emit).toHaveBeenCalled();
    }));
  });
});
