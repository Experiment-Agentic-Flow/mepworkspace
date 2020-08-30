import { ComponentFixture, TestBed, async } from "@angular/core/testing";
import { CategorySelectorComponent } from "./category-selector.component";
import { By } from "@angular/platform-browser";

describe('CategorySelectorComponent', () => {
  let component: CategorySelectorComponent;
  let fixture: ComponentFixture<CategorySelectorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CategorySelectorComponent],
      imports: [
      ],
      providers: [
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(CategorySelectorComponent);
    component = fixture.componentInstance;
    component.category = <any>{ id: 'category-id', filterHeading: 'category-heading' };
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the category heading', () => {
    fixture = TestBed.createComponent(CategorySelectorComponent);
      component = fixture.componentInstance;
      component.expanded = true;
      component.category = <any>{ 
        filterHeading: 'category-heading', 
        children: []
      };

      fixture.detectChanges();

      const subCategoryHeading : HTMLElement = fixture.debugElement.query(By.css('.category-text')).nativeElement

      expect(subCategoryHeading.innerText).toEqual('category-heading');
  });

  describe('Default Expanded', () => {
    it('should have expanded the category when the expanded property was set', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
        component = fixture.componentInstance;
        component.expanded = true;
        component.category = <any>{ 
          id: 'category-id', 
          filterHeading: 'category-heading', 
          children: [ { id: 'sub-category-id', filterHeading: 'sub-category-heading'  } ]
        };
  
        fixture.detectChanges();
  
        const subCategory = fixture.debugElement.query(By.css('.category-child'));
  
        expect(subCategory).not.toBeNull();
    });
  
    it('should NOT have expanded the category when the expanded property was not set', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
        component = fixture.componentInstance;
        component.category = <any>{ 
          id: 'category-id', 
          filterHeading: 'category-heading', 
          children: [ { id: 'sub-category-id', filterHeading: 'sub-category-heading'  } ]
        };
  
        fixture.detectChanges();
  
        const subCategory = fixture.debugElement.query(By.css('.category-child'));
  
        expect(subCategory).toBeNull();
    });
  });

  describe('Expand Category', () => {
    it('should emit ONLY when the category is expanded', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
      component = fixture.componentInstance;
      component.category = <any>{ filterHeading: 'category-heading' };
      const emits = [];
      component.categoryExpanded.subscribe(value => emits.push(value));
      fixture.detectChanges();
  
      // Act
      const categoryHeader: HTMLElement = fixture.debugElement.query(By.css('.category-header')).nativeElement;
      categoryHeader.click(); // Expand
      categoryHeader.click(); // Collapse
      categoryHeader.click(); // Expand

      // Assert
      expect(emits.length).toEqual(2);
    });
  
    it('should emit the category that was expanded', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
      component = fixture.componentInstance;
      component.category = <any>{ id: 'category-id', filterHeading: 'category-heading' };
  
      const emits = [];
      component.categoryExpanded.subscribe(categoryValue => emits.push(categoryValue));
  
      fixture.detectChanges();
  
      // Act
      const categoryHeader: HTMLElement = fixture.debugElement.query(By.css('.category-header')).nativeElement;
      categoryHeader.click();
      
      // Assert
      expect(emits[0]).toEqual({ id: 'category-id', filterHeading: 'category-heading' });
    });

    it('should display the sub category headings', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
        component = fixture.componentInstance;
        component.expanded = true;
        component.category = <any>{ 
          filterHeading: '', 
          children: [ 
            { id: 'sub-category-1', filterHeading: 'sub-category-heading-a' },
            { id: 'sub-category-2', filterHeading: 'sub-category-heading-b' } 
          ]
        };
  
        fixture.detectChanges();
  
        const subCategoryHeading : HTMLElement[] = fixture.debugElement.queryAll(By.css('.category-child')).map(e => e.nativeElement);
  
        expect(subCategoryHeading[0].innerText).toEqual('sub-category-heading-a');
        expect(subCategoryHeading[1].innerText).toEqual('sub-category-heading-b');
    });

    it('should display a down arrow to show that the category is expanded ', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
        component = fixture.componentInstance;
        component.expanded = true;
        component.category = <any>{ 
          filterHeading: '', 
        };
  
        fixture.detectChanges();
  
        const toggleArrow : HTMLElement = fixture.debugElement.query(By.css('.category-toggle-arrow')).nativeElement;
  
        expect(toggleArrow.classList).toContain('ticons-chevron_down');
    });
  });

  describe('Collapse Category', () => {
    it('should emit ONLY when the category is collapsed', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
      component = fixture.componentInstance;
      component.category = <any>{ filterHeading: 'category-heading' };
      const emits = [];
      component.categoryCollapsed.subscribe(value => emits.push(value));
      fixture.detectChanges();
  
      // Act
      const categoryHeader: HTMLElement = fixture.debugElement.query(By.css('.category-header')).nativeElement;
      categoryHeader.click(); // Expand
      categoryHeader.click(); // Collapse
      categoryHeader.click(); // Expand
      
      // Assert
      expect(emits.length).toEqual(1);
    });
  
    it('should emit the category that was collapsed', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
      component = fixture.componentInstance;
      component.category = <any>{ id: 'category-id', filterHeading: 'category-heading' };
  
      const emits = [];
      component.categoryCollapsed.subscribe(categoryValue => emits.push(categoryValue));
  
      fixture.detectChanges();
      const categoryHeader: HTMLElement = fixture.debugElement.query(By.css('.category-header')).nativeElement;
  
      // Act
      categoryHeader.click(); // Expand
      categoryHeader.click(); // Collapse
      
      // Assert
      expect(emits[0]).toEqual({ id: 'category-id', filterHeading: 'category-heading' });
    });

    it('should display a right arrow to show that the category is collapsed ', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
      component = fixture.componentInstance;
      component.expanded = false;
      component.category = <any>{ 
        filterHeading: '', 
      };

        fixture.detectChanges();
  
        const toggleArrow : HTMLElement = fixture.debugElement.query(By.css('.category-toggle-arrow')).nativeElement;
  
        expect(toggleArrow.classList).toContain('ticons-chevron_right');
    });
  });
  
  describe('Select Sub-Category', () => {
    it('should emit the sub category that was selected', () => {
      fixture = TestBed.createComponent(CategorySelectorComponent);
      component = fixture.componentInstance;
      component.expanded = true;
      component.category = <any>{ 
        id: 'category-id', 
        filterHeading: 'category-heading', 
        children: [ { id: 'sub-category-id', filterHeading: 'sub-category-heading'  } ]
      };
  
      const emits = [];
      component.subCategorySelected.subscribe(categoryValue => emits.push(categoryValue));
      fixture.detectChanges();
  
      // Act
      const subCategory: HTMLElement = fixture.debugElement.query(By.css('.category-child')).nativeElement;
      subCategory.click();
      
      // Assert
      expect(emits[0]).toEqual({ id: 'sub-category-id', filterHeading: 'sub-category-heading' });
    });
  });
});
