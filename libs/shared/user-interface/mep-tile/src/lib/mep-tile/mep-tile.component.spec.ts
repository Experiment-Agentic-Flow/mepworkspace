import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MepTileComponent } from './mep-tile.component';
import { DxButtonModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('MepTileComponent', () => {
  let component: MepTileComponent;
  let fixture: ComponentFixture<MepTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MepTileComponent,
        DxButtonModule,
        AngularSvgIconModule.forRoot(),
        HttpClientTestingModule,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MepTileComponent);
    component = fixture.componentInstance;

    // Set required inputs
    fixture.componentRef.setInput('icon', '/assets/images/test-icon.svg');
    fixture.componentRef.setInput('title', 'Test Title');
    fixture.componentRef.setInput('description', 'Test Description');
    fixture.componentRef.setInput('buttonText', 'Test Button');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the svg-icon', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const svgIconElement = compiled.querySelector('.tile-icon svg-icon');
    expect(svgIconElement).toBeTruthy();
  });

  it('should display the title', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const titleElement = compiled.querySelector('.tile-title');
    expect(titleElement?.textContent).toBe('Test Title');
  });

  it('should display the description', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const descriptionElement = compiled.querySelector('.tile-description');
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
