import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TranslocoPipe } from '@ngneat/transloco';
import { of } from 'rxjs';
import { SummaryToolbarComponent } from './summary-toolbar.component';

describe('SummaryToolbarComponent', () => {
  let component: SummaryToolbarComponent;
  let fixture: ComponentFixture<SummaryToolbarComponent>;

  beforeEach(async(() => {
    const translocoServceStub = {
      translate() { },
      config: {
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };
    const translocoPipeStub = <any>{ transform() { } };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [SummaryToolbarComponent],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: TranslocoService, useFactory: () => translocoServceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set item grouping visible flag to true when Item Groupings toolbar button clicked', () => {
    component.onItemGroupingsClick();

    expect(component.itemGroupingsVisible).toBeTruthy();
  });

  it('should reset item grouping visible flag to false when the item groupings popup if closed', () => {
    component.itemGroupingsVisible = true;

    component.onItemGroupingsHidden();

    expect(component.itemGroupingsVisible).toBeFalsy();
  });

  it('should do something (later) when the item groupings changed event is emitted', () => {
    component.onItemGroupingsChanged();

    // To do later: Ensure that the Ids selected are reflected in the summary grid
    expect(component).toBeTruthy();
  });
});
