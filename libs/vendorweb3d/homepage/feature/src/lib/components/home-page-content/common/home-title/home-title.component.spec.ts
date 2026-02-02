import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HomeTitleComponent } from './home-title.component';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';

const titleTextMock = 'title-text-mock';
const titleIconMock = 'title-icon-mock';

describe('HomeTitleComponent', () => {
  let component: HomeTitleComponent;
  let fixture: ComponentFixture<HomeTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeTitleComponent],
      imports: [RouterModule.forRoot([])],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeTitleComponent);
    component = fixture.componentInstance;
    component.titleText = titleTextMock;
    component.titleIcon = titleIconMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct link text', () => {
    expect(component.titleText).toBe(titleTextMock);
  });

  it('should have correct link icon', () => {
    expect(component.titleIcon).toBe(titleIconMock);
  });

  it('should render image with correct src attribute', () => {
    const imgElement = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgElement.src).toContain(titleIconMock);
  });

  it('should render p tag with proper name', () => {
    const nameElement = fixture.debugElement.query(By.css('p')).nativeElement;
    expect(nameElement.textContent).toBe(titleTextMock);
  });
});
