import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrossReferenceListGridComponent } from './cross-reference-list-grid.component';
import { MockService } from 'ng-mocks';
import { Router } from '@angular/router';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

describe('CrossReferenceListGridComponent', () => {
  let component: CrossReferenceListGridComponent;
  let fixture: ComponentFixture<CrossReferenceListGridComponent>;
  const routerStub = MockService(Router);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [CrossReferenceListGridComponent],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(CrossReferenceListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
 

 
});
