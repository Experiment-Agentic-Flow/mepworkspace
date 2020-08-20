import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { DxPopupComponent } from 'devextreme-angular';
import { PDFSource } from 'ng2-pdf-viewer';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-eula',
  templateUrl: './eula.component.html',
  styleUrls: ['./eula.component.scss']
})
export class EulaComponent implements OnInit {
  pdfSrc: PDFSource = {
    url:
      'https://do-ro-us1.dev.dataocean.trimblecloud.com/e/b9c61642-c5b0-4058-a8bc-eb25e1872f35.1?response-content-disposition=attachment%3B+filename%3D%22your_filename1.pdf%22%3B+filename%2A%3Dutf-8%27%27your_filename1.pdf&response-content-type=application%2Fpdf'
  };

  eulaAccepted = 'no';
  displayEula = false;
  featureTerms: boolean;

  @ViewChild(DxPopupComponent, { static: false }) popup: DxPopupComponent;

  constructor(private cookieService: CookieService, private authFacade: AuthFacade, private router: Router, private licenseFacade: LicenseFacade) {
    this.licenseFacade.featureTerms$.pipe(take(1)).subscribe(
      result => {
        this.featureTerms = result;
      }
    );
  }

  ngOnInit() {
    this.displayEula = false;
    this.eulaAccepted = this.cookieService.get('MEPEula');
    this.displayEula = this.eulaAccepted === 'yes' ? false : true;
  }

  accept() {
    this.cookieService.set('MEPEula', 'yes', 1000);
    this.eulaAccepted = 'yes';
    this.displayEula = false;
    this.router.navigate(['']);
  }

  decline() {
    this.authFacade.logout();
  }
}
