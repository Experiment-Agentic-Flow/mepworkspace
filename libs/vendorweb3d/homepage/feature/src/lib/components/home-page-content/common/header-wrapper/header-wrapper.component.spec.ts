import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderWrapperComponent } from './header-wrapper.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

const titleTextMock = 'title-text-mock';
const titleIconMock = 'title-icon-mock';
const linkTextMock = 'link-text-mock';
const linkIconMock = 'link-icon-mock';

describe('HeaderWrapperComponent', () => {
  let component: HeaderWrapperComponent;
  let fixture: ComponentFixture<HeaderWrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HeaderWrapperComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderWrapperComponent);
    component = fixture.componentInstance;
    component.titleText = titleTextMock;
    component.titleIcon = titleIconMock;
    component.linkText = linkTextMock;
    component.linkIcon = linkIconMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct title text', () => {
    expect(component.titleText).toBe(titleTextMock);
  });

  it('should have correct title icon', () => {
    expect(component.titleIcon).toBe(titleIconMock);
  });

  it('should have correct link text', () => {
    expect(component.linkText).toBe(linkTextMock);
  });

  it('should have correct link icon', () => {
    expect(component.linkIcon).toBe(linkIconMock);
  });
});
