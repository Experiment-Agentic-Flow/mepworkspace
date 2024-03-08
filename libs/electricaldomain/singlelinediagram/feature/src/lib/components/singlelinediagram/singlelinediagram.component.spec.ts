import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { SingleLineDiagramComponent } from './singlelinediagram.component';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('SingleLineDiagramComponent', () => {
  let component: SingleLineDiagramComponent;
  let fixture: ComponentFixture<SingleLineDiagramComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SingleLineDiagramComponent],
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([]), BrowserAnimationsModule],
      providers: [ProjectFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(SingleLineDiagramComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
