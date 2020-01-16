import * as request from 'request-promise-native';

export class HttpRequestUtil{  

  // POST request - passed in method, uri and body of message
  public async apiRequest(method, url, body, accessToken): Promise<any> {
    
    let options = {
      method: method,
      headers: {
        //'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      uri: url,
      body: body,
      "resolveWithFullResponse": true,
      json: true,
      "accept": "text/plain"
    };
   
    let result = await <any>request(options);

    return result;

  };

}; // end HttpRequestUtil