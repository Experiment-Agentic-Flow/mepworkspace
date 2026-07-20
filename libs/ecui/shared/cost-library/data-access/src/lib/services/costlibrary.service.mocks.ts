import { HttpClient, HttpHeaders } from '@angular/common/http';
import { MockCrudService } from '@hcworkspace/ecui/utils-common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
// TODO: Phase it out???
/*
@Injectable({
  providedIn: 'root'
})
*/
export class MockCostLibraryItemService extends MockCrudService {
  public env: CostLibraryConfig;
  private http: HttpClient;
  private readonly sanitizer: DomSanitizer;

  constructor() {
    super();
  }

  checkWbsIsInUse(wbsIds: string[]): Observable<boolean> {
    return this.postRequest<boolean>('CheckWbsIsInUse', wbsIds);
  }

  uploadImage(file: FormData): Observable<string> {
    this.headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    this.headers.append('Content-Type', 'multipart/form-data');
    this.headers.append('responseType', 'text');
    return this.client.post(this.getApiUri('UploadImage'), file, { headers: this.headers, responseType: 'text' });
  }

  getFileImage(url: string): any {
    return this.http
      .get(url, {
        responseType: 'blob',
      })
      .pipe(
        map((res: any) => {
          const urlCreator = window.URL;
          const resp = this.sanitizer.bypassSecurityTrustUrl(urlCreator.createObjectURL(res));
          return resp;
        })
      );
  }

  deleteImage(fileDetails: FormData): Observable<boolean> {
    console.log(fileDetails);
    return this.postRequest<boolean>('DeleteImage', fileDetails);
  }

  downloadImage(imgUrl: string): Observable<ArrayBuffer> {
    console.log(imgUrl);
    const imageInBytes = this.getRequest<ArrayBuffer>(`DownloadImage/${imgUrl}`);
    return imageInBytes;
  }

  // getImage(url: string) {
  //   const httpOptions = {
  //     headers: new HttpHeaders({
  //       'Content-Type': 'application/json'
  //     }),
  //     observe: 'response' as 'body',
  //     responseType: 'blob' as 'blob'
  //   };

  //   let res = this.http.get(url, httpOptions);
  //   return res;
  // }

  getFile(imageUrl: string): Observable<Blob> {
    return this.client.get(this.getApiUri(imageUrl), { responseType: 'blob' });
  }
}
