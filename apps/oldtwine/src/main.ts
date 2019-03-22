import { enableProdMode } from "@angular/core";
import { platformBrowserDynamic } from "@angular/platform-browser-dynamic";

import { AppStartupModule } from "./AppStartupModule";
import { environment } from "./environments/environment";

import * as wijmo from "wijmo/wijmo";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

// https://angular.io/guide/deployment#enable-production-mode
if (environment.production) {
  enableProdMode();
}

wijmo.setLicenseKey(
    "staging.stimating.com, 849459821937895#B0qdZR7dV9EVyhkQ5AjbS3iYMpFNGRWa4NTMvlFMOJFZ0RmcXR6VppFOi9me4oGeEp5bOdTSSdHUvd6a4REZLpUdtlGTDR7R8lFSwxWUlFlUwdDV9BjYxkWZ7dXcmZUTPN5KFlUepRVMyNGMDVlcEBjd8NnUX3CM9Ekdih5K0RWRTZWOSlEczYnUCVFSx5UYk5UUnZUNNNTSxZnMMRUMpNFTypEZDlUard5MoRTU6UHTQpld4JlbEdUeBNGeiZDa6onT7c6ZBdXdzp5L7NkN5QTbRp6MrUleO5kZGBTZHJTWDhEb8Q6LrhHS4VlUX34UwxkN8F5RmJlUiojITJCLiEDRyE4MyIzMiojIIJCL9MjM9ETO7MzN0IicfJye35XX3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTis7W0ICZyBlIsIyNycjM7ADIwMzNwgTMwIjI0ICdyNkIsISbvNmLn9Wa4FWbpR7cucmbpdWY4NnI0IyctRkIsISbvNmLlxmYtlmc4B4cud7bk3FZlJiOiEmTDJCLiUTO8czM9EjM8kTN4kDN8IiOiQWSiwSfiIjd8EDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TPB3kcS9UT5V5THdWTWp5KMBnSad6YUlXeqVVW83WbvAHcI3WZVVTNSFESIF5YMJXdWl7VBljbkhmY05EV93CS7clM8ZET0dmVCZGWDtEbqJjSpJFdyUHWRdGVShXVfR");

platformBrowserDynamic()
  .bootstrapModule(AppStartupModule)
  .catch(err => console.log(err));
