import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcCollapseComponent, CollapseOptions } from './collapse.component';

describe('ModusWcCollapseComponent', () => {
  let component: ModusWcCollapseComponent;
  let fixture: ComponentFixture<ModusWcCollapseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcCollapseComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcCollapseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start collapsed by default', () => {
    expect(component.internalExpanded()).toBe(false);
  });

  it('should expand when expanded input is true', () => {
    fixture.componentRef.setInput('expanded', true);
    fixture.detectChanges();
    expect(component.internalExpanded()).toBe(true);
  });

  it('should toggle on header click', () => {
    const header = fixture.nativeElement.querySelector('.modus-collapse-header');
    expect(component.internalExpanded()).toBe(false);
    
    header.click();
    fixture.detectChanges();
    expect(component.internalExpanded()).toBe(true);
    
    header.click();
    fixture.detectChanges();
    expect(component.internalExpanded()).toBe(false);
  });

  it('should render title from options', () => {
    const options: CollapseOptions = { title: 'Test Title' };
    fixture.componentRef.setInput('options', options);
    fixture.detectChanges();
    
    const title = fixture.nativeElement.querySelector('.modus-collapse-title');
    expect(title?.textContent?.trim()).toBe('Test Title');
  });

  it('should render description from options', () => {
    const options: CollapseOptions = { 
      title: 'Test Title',
      description: 'Test Description'
    };
    fixture.componentRef.setInput('options', options);
    fixture.detectChanges();
    
    const description = fixture.nativeElement.querySelector('.modus-collapse-description');
    expect(description?.textContent?.trim()).toBe('Test Description');
  });

  it('should render icon from options', () => {
    const options: CollapseOptions = { 
      title: 'Test Title',
      icon: 'help'
    };
    fixture.componentRef.setInput('options', options);
    fixture.detectChanges();
    
    const icon = fixture.nativeElement.querySelector('.modus-icons');
    expect(icon?.textContent?.trim()).toBe('help');
  });

  it('should apply bordered class when bordered is true', () => {
    fixture.componentRef.setInput('bordered', true);
    fixture.detectChanges();
    
    const collapse = fixture.nativeElement.querySelector('.modus-collapse');
    expect(collapse.classList.contains('modus-collapse--bordered')).toBe(true);
  });

  it('should emit expandedChange event on toggle', (done) => {
    component.expandedChange.subscribe((event: CustomEvent) => {
      expect(event.detail.expanded).toBe(true);
      done();
    });
    
    component.toggle();
  });
});
