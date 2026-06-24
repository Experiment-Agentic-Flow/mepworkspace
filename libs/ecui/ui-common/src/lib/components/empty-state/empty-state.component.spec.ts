import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { EmptyStateComponent } from './empty-state.component';
import { EmptyStateData } from './empty-state-data';

describe(EmptyStateComponent.name, () => {
  let fixture: ComponentFixture<EmptyStateComponent>;
  let component: EmptyStateComponent;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [EmptyStateComponent],
      providers: [provideZoneChangeDetection()]
    }).compileComponents();
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(EmptyStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      createComponent();
      expect(component).toBeTruthy();
    });
  });

  describe('icon rendering', () => {
    it('should display icon image when icon input is not noIcon', () => {
      createComponent();
      component.icon = 'some-icon.svg';
      fixture.detectChanges();
      const img = fixture.debugElement.query(By.css('img'));
      expect(img).toBeTruthy();
      expect(img.nativeElement.getAttribute('src')).toContain('some-icon.svg');
    });

    it('should hide icon image when icon input is set to noIcon', () => {
      createComponent();
      component.icon = EmptyStateData.noIcon;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('img'))).toBeNull();
    });

    it('should apply iconWidth style to the icon image when icon is visible', () => {
      createComponent();
      component.iconWidth = '200px';
      fixture.detectChanges();
      const img = fixture.debugElement.query(By.css('img'));
      expect(img).not.toBeNull();
      expect(img.nativeElement.style.width).toBe('200px');
    });
  });

  describe('layout', () => {
    it('should render a single table row when isHorizontal is true', () => {
      createComponent();
      component.isHorizontal = true;
      fixture.detectChanges();
      expect(fixture.debugElement.queryAll(By.css('tr')).length).toBe(1);
    });

    it('should render two table rows when isHorizontal is false', () => {
      createComponent();
      component.isHorizontal = false;
      fixture.detectChanges();
      expect(fixture.debugElement.queryAll(By.css('tr')).length).toBe(2);
    });

    it('should apply titleWidth style to title in vertical layout when isHorizontal is false', () => {
      createComponent();
      component.isHorizontal = false;
      component.title = 'Vertical Title';
      component.titleWidth = '250px';
      fixture.detectChanges();
      const titleEl = fixture.debugElement.query(By.css('.empty-state-title'));
      expect(titleEl.nativeElement.style.width).toBe('250px');
    });
  });

  describe('text content', () => {
    it('should display title text when title input is provided', () => {
      createComponent();
      component.title = 'My Title';
      fixture.detectChanges();
      const titleEl = fixture.debugElement.query(By.css('.empty-state-title'));
      expect(titleEl.nativeElement.textContent.trim()).toBe('My Title');
      expect(fixture.debugElement.query(By.css('.empty-state-text'))).toBeNull();
    });

    it('should display innerText element when innerText input is provided', () => {
      createComponent();
      component.title = 'My Title';
      component.innerText = 'Some inner text';
      fixture.detectChanges();
      const titleEl = fixture.debugElement.query(By.css('.empty-state-title'));
      const textEl = fixture.debugElement.query(By.css('.empty-state-text'));
      expect(titleEl).toBeTruthy();
      expect(titleEl.nativeElement.textContent.trim()).toBe('My Title');
      expect(textEl).toBeTruthy();
      expect(textEl.nativeElement.textContent.trim()).toBe('Some inner text');
    });

    it('should hide innerText element when innerText input is not provided', () => {
      createComponent();
      component.innerText = undefined as unknown as string;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('.empty-state-text'))).toBeNull();
    });

    it('should apply maxTextWidth style to inner text element when maxTextWidth is provided', () => {
      createComponent();
      component.innerText = 'Some text';
      component.maxTextWidth = '300px';
      fixture.detectChanges();
      const textEl = fixture.debugElement.query(By.css('.empty-state-text'));
      expect(textEl.nativeElement.style.maxWidth).toBe('300px');
    });
  });

  describe('background color', () => {
    it('should apply custom backgroundColor to the empty-state element when provided', () => {
      createComponent();
      component.backgroundColor = 'rgb(0, 128, 255)';
      fixture.detectChanges();
      const el = fixture.debugElement.query(By.css('.empty-state'));
      expect(el.nativeElement.style.backgroundColor).toBe('rgb(0, 128, 255)');
    });

    it('should apply default backgroundColor to the empty-state element when not overridden', () => {
      createComponent();
      const el = fixture.debugElement.query(By.css('.empty-state'));
      expect(el.nativeElement.style.backgroundColor).toBe('rgb(238, 243, 246)');
    });
  });

  describe('id binding', () => {
    it('should set container id by appending "container" suffix to id input', () => {
      createComponent();
      component.id = 'test-id';
      fixture.detectChanges();
      const container = fixture.debugElement.query(By.css('.empty-state-container'));
      expect(container.nativeElement.id).toBe('test-idcontainer');
    });

    it('should set inner div id from id input', () => {
      createComponent();
      component.id = 'test-id';
      fixture.detectChanges();
      const el = fixture.debugElement.query(By.css('.empty-state'));
      expect(el.nativeElement.id).toBe('test-id');
    });
  });

  describe('EmptyStateData', () => {
    it('should have default values when instantiated', () => {
      const data = new EmptyStateData();
      expect(data.icon).toBe('common-empty-state-item.svg');
      expect(data.iconWidth).toBe('120px');
      expect(data.isHorizontal).toBe(true);
    });

    it('should expose noIcon static constant with value noIcon', () => {
      expect(EmptyStateData.noIcon).toBe('noIcon');
    });
  });
});