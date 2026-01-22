import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RefreshUploadsComponent } from './refresh-uploads.component';
import { DxTooltipModule } from 'devextreme-angular';

describe('RefreshUploadsComponent', () => {
  let component: RefreshUploadsComponent;
  let fixture: ComponentFixture<RefreshUploadsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RefreshUploadsComponent],
      imports: [DxTooltipModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RefreshUploadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the reload', () => {
    const emitSpy = jest.spyOn(component.reload, 'emit');
    component.reloadUploads();
    expect(emitSpy).toHaveBeenCalled();
  });
});
