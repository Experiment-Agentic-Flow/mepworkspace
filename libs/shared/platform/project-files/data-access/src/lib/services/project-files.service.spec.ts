import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, fakeAsync } from '@angular/core/testing';
import { FileUploadResponse, PARENT_TYPE, STATUS, TYPE } from '@hcworkspace/shared/platform/projects/model';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { ProjectFilesService } from './project-files.service';

describe('ProjectFilesService', () => {
  let service: ProjectFilesService;

  const connectURI = 'http://trimble.connect.service/trimbleconnectservice';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ ProjectFilesService, provide: TRIMBLE_CONNECT_API_URI, useValue: connectURI }],
    });
    service = TestBed.inject(ProjectFilesService);
  });

  let initialWindowFetch: typeof window.fetch;
  beforeEach(() => {
    initialWindowFetch = window.fetch;
    window.fetch = jest.fn();
  });

  afterEach(() => {
    (window.fetch as jest.Mock).mockClear();
    window.fetch = initialWindowFetch;

    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('downloadConnectFile()', () => {
    it('should download file from Trimble Connect', fakeAsync(async () => {
      const blob: Blob = {} as Blob;
      const okResponse: Response = { blob() {} } as Response;
      jest.spyOn(okResponse, 'blob').mockReturnValue(Promise.resolve(blob));

      window.fetch = jest.fn().mockImplementation(() => Promise.resolve(okResponse));

      const fileId = 'file-Id';
      const mockFile = {
        id: fileId,
        version: '1.0',
        url: 'file-download-url',
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectFilesService = TestBed.inject(ProjectFilesService);

      const pResult = subject.downloadConnectFile(fileId);

      const req = httpTestingController.expectOne(`${connectURI}/files/fs/${fileId}/downloadurl`);

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual(`${connectURI}/files/fs/${fileId}/downloadurl`);

      req.flush(mockFile);

      const result = await pResult;
      expect(result).toBe(blob);

      expect(window.fetch).toHaveBeenNthCalledWith(1, 'file-download-url');
      expect(okResponse.blob).toHaveBeenCalled();
    }));
  });

  describe('getConnectFileDownloadUrl()', () => {
    it('should get Trimble Connect file download url', fakeAsync(async () => {
      const fileId = 'file-Id';
      const mockFile = {
        id: fileId,
        version: '1.0',
        url: 'file-download-url',
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ProjectFilesService = TestBed.inject(ProjectFilesService);

      const pResult = subject.getConnectFileDownloadUrl(fileId);

      const req = httpTestingController.expectOne(`${connectURI}/files/fs/${fileId}/downloadurl`);

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual(`${connectURI}/files/fs/${fileId}/downloadurl`);

      req.flush(mockFile);

      const result = await pResult;
      expect(result).toBe(mockFile);
    }));
  });

  describe('uploadTrimbleConnectFile()', () => {
    it('should upload a file to Trimble Connect and return the upload id', (done) => {
      const parentId = 'parent-id';
      const blob: Blob = {} as Blob;

      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });

      // Define the expected response data from POST
      const fileUploadResponse: FileUploadResponse = {
        contents: [
          {
            fileset: true,
            multipart: false,
            status: STATUS.uploadable,
            type: TYPE.singlepart,
            url: 'put-url-example',
          },
        ],
        created: '',
        createdBy: {
          id: 'userId',
          tiduuid: 'tid',
        },
        name: 'test_file.pdf',
        parentId: 'parent-id',
        parentType: PARENT_TYPE.folder,
        projectId: 'project-id',
        status: STATUS.uploadable,
        uploadId: 'upload-id',
      };

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      // Call the method that uploads to TC and chains the requests
      service.uploadFileToConnect(mockFile, parentId).then((result) => {
        // Assert the success of the chain
        expect(result).toEqual('upload-id');
        done();
      });

      // Expect the POST request
      const postRequest = httpTestingController.expectOne(
        `${connectURI}/files/fs/upload?parentId=${parentId}&parentType=FOLDER`
      );
      expect(postRequest.request.method).toEqual('POST');

      // Respond to the POST request with the expected response data
      postRequest.flush(fileUploadResponse);

      // setting timeout to allow POST promise to resolve
      setTimeout(() => {
        // Expect the PUT request with the URL from the response and the file to be uploaded
        const putRequest = httpTestingController.expectOne('put-url-example');
        expect(putRequest.request.method).toEqual('PUT');

        //Assert the file details
        const uploadedFile = putRequest.request.body as File;
        expect(uploadedFile).toBeInstanceOf(File);
        expect(uploadedFile.name).toEqual(fileName);
        expect(uploadedFile.type).toEqual(fileType);

        // Assert the file content
        const reader = new FileReader();
        reader.onloadend = () => {
          expect(reader.result).toEqual(fileContent);
        };
        reader.readAsText(uploadedFile);

        // Respond to the PUT request
        putRequest.flush(blob);

        // Flush any remaining requests
        httpTestingController.verify();
      });
    });

    it('should throw an error if the upload status is not uploadable', (done) => {
      const parentId = 'parent-id';

      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });

      // Define the expected response data from POST
      const fileUploadResponse: FileUploadResponse = {
        contents: [
          {
            fileset: true,
            multipart: false,
            status: 'NOT_UPLOADABLE' as STATUS,
            type: TYPE.singlepart,
            url: 'put-url-example',
          },
        ],
        created: '',
        createdBy: {
          id: 'userId',
          tiduuid: 'tid',
        },
        name: 'test_file.pdf',
        parentId: 'parent-id',
        parentType: PARENT_TYPE.folder,
        projectId: 'project-id',
        status: 'NOT_UPLOADABLE' as STATUS,
        uploadId: 'upload-id',
      };

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      // Call the method that uploads to TC and chains the requests
      service.uploadFileToConnect(mockFile, parentId).catch((error) => {
        // Assert error
        expect(error).toBe('Failed to upload file to Connect');
        done();
      });

      // Expect the POST request
      const postRequest = httpTestingController.expectOne(
        `${connectURI}/files/fs/upload?parentId=${parentId}&parentType=FOLDER`
      );
      expect(postRequest.request.method).toEqual('POST');

      // Respond to the POST request with the expected response data
      postRequest.flush(fileUploadResponse);
    });

    it('should throw an error if the response does not contain a contents array', (done) => {
      const parentId = 'parent-id';

      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });

      // Define the expected response data from POST
      const fileUploadResponse: FileUploadResponse = {
        contents: [],
        created: '',
        createdBy: {
          id: 'userId',
          tiduuid: 'tid',
        },
        name: 'test_file.pdf',
        parentId: 'parent-id',
        parentType: PARENT_TYPE.folder,
        projectId: 'project-id',
        status: STATUS.uploadable,
        uploadId: 'upload-id',
      };

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      // Call the method that uploads to TC and chains the requests
      service.uploadFileToConnect(mockFile, parentId).catch((error) => {
        // Assert error
        expect(error).toBe('Failed to upload file to Connect');
        done();
      });

      // Expect the POST request
      const postRequest = httpTestingController.expectOne(
        `${connectURI}/files/fs/upload?parentId=${parentId}&parentType=FOLDER`
      );
      expect(postRequest.request.method).toEqual('POST');

      // Respond to the POST request with the expected response data
      postRequest.flush(fileUploadResponse);
    });
  });

  describe('getConnectFileId', () => {
    it('should get the connect file id based on upload id', (done) => {
      const fileUploadId = 'file-upload-id';
      const getResponse = { fileId: 'file-id' };
      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getConnectFileId(fileUploadId).then((result) => {
        expect(result).toEqual(getResponse);
        done();
      });

      const getRequest = httpTestingController.expectOne(
        `${connectURI}/files/fs/upload?uploadId=${fileUploadId}&wait=true`
      );
      expect(getRequest.request.method).toEqual('GET');

      getRequest.flush(getResponse);
    });
  });

  describe('getOrCreateFolder', () => {
    it('should get the folder if it exists', (done) => {
      const folderName = 'folder-name';
      const projectId = 'project-id';
      const parentId = 'parent-id';
      const folderResponse = {
        id: 'folder-id',
        name: folderName,
        parentId: parentId,
        projectId: projectId,
        type: PARENT_TYPE.folder,
      };

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getOrCreateFolder(folderName, projectId, parentId).then((result) => {
        expect(result).toEqual(folderResponse);
        done();
      });

      const getRequest = httpTestingController.expectOne(
        `${connectURI}/search?projectId=${projectId}&type=${PARENT_TYPE.folder}&query=${encodeURIComponent(folderName)}`
      );
      expect(getRequest.request.method).toEqual('GET');

      getRequest.flush([{ type: 'FOLDER', details: folderResponse }]);
    });

    it('should create the folder if it does not exist', (done) => {
      const folderName = 'folder-name';
      const projectId = 'project-id';
      const parentId = 'parent-id';
      const folderResponse = {
        id: 'folder-id',
        name: 'not_existing_folder_name',
        parentId: parentId,
        projectId: projectId,
        type: PARENT_TYPE.folder,
      };

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getOrCreateFolder(folderName, projectId, parentId).then((result) => {
        expect(result).toEqual(folderResponse);
        done();
      });

      const getRequest = httpTestingController.expectOne(
        `${connectURI}/search?projectId=${projectId}&type=${PARENT_TYPE.folder}&query=${encodeURIComponent(folderName)}`
      );
      expect(getRequest.request.method).toEqual('GET');

      getRequest.flush([]);

      setTimeout(() => {
        const postRequest = httpTestingController.expectOne(`${connectURI}/folders`);
        expect(postRequest.request.method).toEqual('POST');
        expect(postRequest.request.body).toEqual({ name: folderName, parentId });

        postRequest.flush(folderResponse);
      });
    });

    it('should return null if the folder cannot be created', (done) => {
      const folderName = 'folder-name';
      const projectId = 'project-id';
      const parentId = 'parent-id';

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getOrCreateFolder(folderName, projectId, parentId).then((result) => {
        expect(result).toBeNull();
        done();
      });

      const getRequest = httpTestingController.expectOne(
        `${connectURI}/search?projectId=${projectId}&type=${PARENT_TYPE.folder}&query=${encodeURIComponent(folderName)}`
      );
      expect(getRequest.request.method).toEqual('GET');

      getRequest.flush([]);

      setTimeout(() => {
        const postRequest = httpTestingController.expectOne(`${connectURI}/folders`);
        expect(postRequest.request.method).toEqual('POST');
        expect(postRequest.request.body).toEqual({ name: folderName, parentId });

        postRequest.flush(null);
      });
    });
  });

  describe('renameFileInConnect', () => {
    it('should rename the file in Trimble Connect', (done) => {
      const fileId = 'file-id';
      const newFileName = 'new-file-name';
      const response = { id: fileId, name: newFileName };

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.renameFileInConnect(fileId, newFileName).then((result) => {
        expect(result).toEqual(response);
        done();
      });

      const patchRequest = httpTestingController.expectOne(`${connectURI}/files/${fileId}`);
      expect(patchRequest.request.method).toEqual('PATCH');
      expect(patchRequest.request.body).toEqual({ name: newFileName });

      patchRequest.flush(response);
    });

    it('should handle error when renaming the file in Trimble Connect', (done) => {
      const fileId = 'file-id';
      const newFileName = 'new-file-name';

      const service: ProjectFilesService = TestBed.inject(ProjectFilesService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.renameFileInConnect(fileId, newFileName).catch((error) => {
        expect(error).toBeTruthy();
        done();
      });

      const patchRequest = httpTestingController.expectOne(`${connectURI}/files/${fileId}`);
      expect(patchRequest.request.method).toEqual('PATCH');
      expect(patchRequest.request.body).toEqual({ name: newFileName });

      patchRequest.flush(null, { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
