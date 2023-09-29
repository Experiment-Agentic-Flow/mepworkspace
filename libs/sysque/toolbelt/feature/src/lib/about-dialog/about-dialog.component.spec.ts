import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AboutDialogComponent } from './about-dialog.component';
import { DxButtonModule } from 'devextreme-angular';

describe('AboutDialogComponent', () => {
  let component: AboutDialogComponent;
  let fixture: ComponentFixture<AboutDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AboutDialogComponent],
      imports :[DxButtonModule]
    }).compileComponents();

    fixture = TestBed.createComponent(AboutDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.aboutinfo).toBeTruthy();
  });

  it('should display the correct title', () => {
    component.loadAboutInfo()
    expect(component.aboutinfo.companyName).toContain('Trimble Inc');
    expect(component.aboutinfo.productName).toContain('SysQue Electrcial');
    expect(component.aboutinfo.version).toContain('1.0.2');
    expect(component.aboutinfo.copyrights).toContain('© Copyright 2023, Trimble Inc.');
    expect(component.aboutinfo.useremail).toContain('dummyuser@trimble.com');
  });

  it('should close window', () => {
    component.closeWindow();
      expect(component.visible).toBeFalsy();
  });
});
