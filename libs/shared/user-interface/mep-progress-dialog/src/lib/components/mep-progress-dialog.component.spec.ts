import { DialogRef } from '@ngneat/dialog';
import { provideZoneChangeDetection } from '@angular/core';
import { MepProgressDialogComponent } from './mep-progress-dialog.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

describe('MepProgressDialogComponent', () => {
  let component: MepProgressDialogComponent;
  let fixture: ComponentFixture<MepProgressDialogComponent>;

  const dialogRefStub = {
    data: { title: 'Test Title', progressStatus$: of({ progress: 50, progressText: '50% complete' }) },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MepProgressDialogComponent],
      providers: [{ provide: DialogRef, useFactory: () => dialogRefStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MepProgressDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the title, the progress and the progressText from the dialogRef', () => {
    expect(component.title).toEqual('Test Title');
    expect(component.progress).toEqual(50);
    expect(component.progressText).toEqual('50% complete');
  });
});
