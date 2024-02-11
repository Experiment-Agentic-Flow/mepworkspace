import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { LinkEstimateWithoutProjectComponent } from './link-estimate-without-project.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { SetProjectComponent } from '../set-project/set-project.component';

describe('LinkEstimateWithoutProjectComponent', () => {
  let fixture: ComponentFixture<LinkEstimateWithoutProjectComponent>;
  let component: LinkEstimateWithoutProjectComponent;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        LinkEstimateWithoutProjectComponent,
        MockComponent(SetProjectComponent),
      ],

      providers: [{ provide: TranslocoService }],
    }).compileComponents();
  });

  function createComponent(detectChanges: boolean = true) {
    fixture = TestBed.createComponent(LinkEstimateWithoutProjectComponent);
    component = fixture.componentInstance;

    if (detectChanges) {
      fixture.detectChanges();
    }
  }

  describe('createNewProject', () => {
    it('should call createNewProject when createNewProject is called', () => {
      createComponent();

      component.createNewProject();

      expect(component.setProjectMode).toEqual('create');
    });
  });

  describe('selectExistingProject', () => {
    it('should call selectExistingProject when selectExistingProject is called', () => {
      createComponent();

      component.selectExistingProject();

      expect(component.setProjectMode).toEqual('select');
    });
  });

  describe('onCloseSetProject', () => {
    it('should call onCloseSetProject when onCloseSetProject is called', () => {
      createComponent();

      component.onCloseSetProject();

      expect(component.setProjectMode).toBeUndefined();
    });
  });
});
