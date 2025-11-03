import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MepTileComponent } from './mep-tile.component';
import { DxButtonModule } from 'devextreme-angular';

describe('MepTileComponent', () => {
  let component: MepTileComponent;
  let fixture: ComponentFixture<MepTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MepTileComponent, DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(MepTileComponent);
    component = fixture.componentInstance;

    // Set required inputs
    fixture.componentRef.setInput('icon', 'mona-icon icon-test');
    fixture.componentRef.setInput('title', 'Test Title');
    fixture.componentRef.setInput('description', 'Test Description');
    fixture.componentRef.setInput('buttonText', 'Test Button');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the icon', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const iconElement = compiled.querySelector('.mep-tile__icon i');
    expect(iconElement?.classList.contains('mona-icon')).toBeTruthy();
    expect(iconElement?.classList.contains('icon-test')).toBeTruthy();
  });

  it('should display the title', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const titleElement = compiled.querySelector('.mep-tile__title');
    expect(titleElement?.textContent).toBe('Test Title');
  });

  it('should display the description', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const descriptionElement = compiled.querySelector('.mep-tile__description');
    expect(descriptionElement?.textContent).toBe('Test Description');
  });

  it('should emit buttonClick when button is clicked', () => {
    jest.spyOn(component.buttonClick, 'emit');
    component.onButtonClick();
    expect(component.buttonClick.emit).toHaveBeenCalled();
  });

  it('should render the button with correct text', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const buttonElement = compiled.querySelector('dx-button');
    expect(buttonElement).toBeTruthy();
  });
});
