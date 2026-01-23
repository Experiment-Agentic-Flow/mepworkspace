import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the welcome title', () => {
    const h1Element = fixture.nativeElement.querySelector('h1');
    expect(h1Element).toBeTruthy();
    expect(h1Element.textContent).toContain('Welcome to Corsa');
  });

  it('should render the subtitle', () => {
    const subtitleElement = fixture.nativeElement.querySelector('.subtitle');
    expect(subtitleElement).toBeTruthy();
    expect(subtitleElement.textContent).toContain('Your fabrication management solution');
  });

  it('should render the welcome message', () => {
    const messageElement = fixture.nativeElement.querySelector('p:not(.subtitle)');
    expect(messageElement).toBeTruthy();
    expect(messageElement.textContent).toContain('Get started by exploring');
  });
});
