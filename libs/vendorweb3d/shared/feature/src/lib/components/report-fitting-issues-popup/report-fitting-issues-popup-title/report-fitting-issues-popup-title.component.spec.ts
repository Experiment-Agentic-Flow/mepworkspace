import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFittingIssuesPopupTitleComponent } from './report-fitting-issues-popup-title.component';
import { DxButtonModule } from 'devextreme-angular';

describe('ReportFittingIssuesPopupTitleComponent', () => {
  let component: ReportFittingIssuesPopupTitleComponent;
  let fixture: ComponentFixture<ReportFittingIssuesPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportFittingIssuesPopupTitleComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportFittingIssuesPopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close() is called', () => {
    const closePopupEmitSpy = jest.spyOn(component.closePopup, 'emit');

    component.close();

    expect(closePopupEmitSpy).toHaveBeenCalled();
  });
});
