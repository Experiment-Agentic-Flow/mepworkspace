import { tidAccessToken } from './access';
import { lcLegacyApiUrl } from './studio-env';

export class LiveCountLegacyHttpApi {
  createJob(jobId: string, jobName: string) {
    return fetch(`${lcLegacyApiUrl()}/takeoff/job`, {
      method: 'PUT',
      body: JSON.stringify({ id: jobId, name: jobName }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  getDrawingsByJobId(jobId: string) {
    return fetch(`${lcLegacyApiUrl()}/takeoff/drawing/job/${jobId}`, {
      headers: {
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }
}
