import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageFooterComponent } from './home-page-footer.component';

describe('HomePageFooterComponent', () => {
  let component: HomePageFooterComponent;
  let fixture: ComponentFixture<HomePageFooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [HomePageFooterComponent],
      providers: [],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomePageFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit disclaimerClicked event when onDisclaimerClick() is called', () => {
    const disclaimerClickedSpy = jest.spyOn(component.disclaimerClicked, 'emit');

    component.onDisclaimerClick();

    expect(disclaimerClickedSpy).toHaveBeenCalled();
  });
});
