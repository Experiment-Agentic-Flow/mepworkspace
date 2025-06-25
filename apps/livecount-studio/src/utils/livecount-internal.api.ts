import { tidAccessToken } from './access';
import { lcInternalJobsV1ApiUrl } from './studio-env';

export class LiveCountInternalApi {
  getJobs() {
    return fetch(`${lcInternalJobsV1ApiUrl()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }
}
