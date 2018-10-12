
import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthenticateModule, CredentialConfigService, CredentialService } from '@hcworkspace/authenticate';
import { ParentnavComponent } from './parentnav/parentnav.component';
<<<<<<< HEAD
import { DxMenuModule } from 'node_modules/devextreme-angular';
=======
import { DxMenuModule } from 'devextreme-angular';
import { CredentialService } from 'libs/authenticate/src/lib/services/credential.service';
>>>>>>> 93121d9069d398d978ff21a32c53659bc1194bc9
import { HttpClientTestingModule } from '@angular/common/http/testing';
describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, AuthenticateModule, DxMenuModule, HttpClientTestingModule],
      declarations: [AppComponent, ParentnavComponent],
      providers: [CredentialService, {provide: CredentialConfigService, useValue: {}}]
    }).compileComponents();
  }));
  it('should create the app', async(() => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  }));
  //boilerplate
  // it(`should have as title 'hcui'`, async(() => {
  //   const fixture = TestBed.createComponent(AppComponent);
  //   const app = fixture.debugElement.componentInstance;
  //   expect(app.title).toEqual('hcui');
  // }));
  // it('should render title in a h1 tag', async(() => {
  //   const fixture = TestBed.createComponent(AppComponent);
  //   fixture.detectChanges();
  //   const compiled = fixture.debugElement.nativeElement;
  //   expect(compiled.querySelector('h1').textContent).toContain(
  //     'Welcome to hcui!'
  //   );
  // }));
});
