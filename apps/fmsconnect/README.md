# fmsconnect-app

This is for integration of Trimble Connect's File Management System with the Accubid Anywhere Desktop app.

Link to Trimble Connect's File Management System: https://docs.google.com/document/d/1SYmWkM7YDm9_2yx4ROSZ1DpcpFp9HDqFZ3ugBnGNkuw/edit#

The access token and Trimble Connect Project Id will be provided in the query params: `accesstoken` and `projectid`.

In order to run the app on your local machine:
Run `npx nx run fmsconnect:serve`.

**NOTE:** This web app is unable to run in Google Chrome, so please use Microsoft Edge instead.

Enter the url: `http://localhost:4200/?accesstoken=<YOUR_ACCESS_TOKEN>&projectid=<YOUR_PROJECT_ID>` 

The UI when the app is successfully loaded:
![](../../apps/fmsconnect/images/trimble-connect-fms-integration.png)


## Running unit tests

Run `npx nx run fmsconnect:test` to execute the unit tests.
