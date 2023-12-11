import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnOptionsContainerComponent } from './column-options-container.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockModule } from 'ng-mocks';
import { DxScrollViewModule } from 'devextreme-angular';

describe('ColumnOptionsContainerComponent', () => {
  let component: ColumnOptionsContainerComponent;
  let fixture: ComponentFixture<ColumnOptionsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnOptionsContainerComponent, MockComponent(SplitComponent), MockDirective(SplitAreaDirective), MockModule(DxScrollViewModule),],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit cancel clicked event on Cancel Button Click', () => {
    let cancelSpy = spyOn(component.columnOptionsPanelClosed, 'emit');
    component.onCancelButtonClick();

    expect(cancelSpy).toHaveBeenCalled();
  });
});
