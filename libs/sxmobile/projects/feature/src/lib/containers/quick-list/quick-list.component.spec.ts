import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickListComponent } from './quick-list.component';
import { MockService } from 'ng-mocks';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY } from 'rxjs';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('QuickListComponent', () => {
  let component: QuickListComponent;
  let fixture: ComponentFixture<QuickListComponent>;
  let location: Location;


  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedProject$: EMPTY,
    getQuickLists$: EMPTY
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [QuickListComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(QuickListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(QuickListComponent);
    const component = fixture.componentInstance;
    component.form = new FormBuilder().group({});

    expect(component).toBeTruthy();
  });
});
