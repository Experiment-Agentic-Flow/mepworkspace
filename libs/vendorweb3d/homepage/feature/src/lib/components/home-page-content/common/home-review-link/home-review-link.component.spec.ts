import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeReviewLinkComponent } from './home-review-link.component';
import { By } from '@angular/platform-browser';

const linkTextMock = "link-text-mock";
const linkIconMock = "link-icon-mock";

describe('HomeReviewLinkComponent', () => {
  let component: HomeReviewLinkComponent;
  let fixture: ComponentFixture<HomeReviewLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeReviewLinkComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeReviewLinkComponent);
    component = fixture.componentInstance;
    component.linkText = linkTextMock;
    component.linkIcon = linkIconMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct link text', () => {
    expect(component.linkText).toBe(linkTextMock);
  });

  it('should have correct link icon', () => {
    expect(component.linkIcon).toBe(linkIconMock);
  });

  it('should render image with correct src attribute', () => {
    const imgElement = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgElement.src).toContain(linkIconMock);
  });

  it('should render a tag with proper name', () => {
    const nameElement = fixture.debugElement.query(By.css('a')).nativeElement;
    expect(nameElement.textContent).toBe(linkTextMock);
  });
});
