import { extractCsvFileHeaders } from './csv-parser.util';

if (typeof Blob.prototype.text !== 'function') {
  Blob.prototype.text = function () {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(this);
    });
  };
}

function createCsvFile(content: string): File {
  return new File([content], 'test.csv', { type: 'text/csv' });
}

describe('extractCsvFileHeaders', () => {
  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('should return headers from a simple CSV', async () => {
    const file = createCsvFile('Description,Supplier,Total price\nType,30,Material');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description', 'Supplier', 'Total price']);
  });

  it('should trim whitespace from headers', async () => {
    const file = createCsvFile('  Description , Supplier , Total price  \ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description', 'Supplier', 'Total price']);
  });

  it('should filter out empty headers', async () => {
    const file = createCsvFile('Description,,Supplier,\ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description', 'Supplier']);
  });

  it('should return empty array when file is empty', async () => {
    const file = createCsvFile('');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual([]);
  });

  it('should return empty array when first line is whitespace only', async () => {
    const file = createCsvFile('   \ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual([]);
  });

  it('should handle file with only one line and no newline', async () => {
    const file = createCsvFile('Description,Supplier,Total price');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description', 'Supplier', 'Total price']);
  });

  it('should handle Windows-style line endings (\\r\\n)', async () => {
    const file = createCsvFile('Description,Supplier,Total price\r\ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description', 'Supplier', 'Total price']);
  });

  it('should handle quoted fields containing commas', async () => {
    const file = createCsvFile('"Description, Supplier",Total price,Type\ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description, Supplier', 'Total price', 'Type']);
  });

  it('should handle escaped double quotes inside quoted fields', async () => {
    const file = createCsvFile('"Description ""Supplier""",Total price\ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description "Supplier"', 'Total price']);
  });

  it('should handle a single header column', async () => {
    const file = createCsvFile('Description\nvalue');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description']);
  });

  it('should handle all empty columns returning empty array', async () => {
    const file = createCsvFile(',,\ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual([]);
  });

  it('should handle quoted field with no special characters', async () => {
    const file = createCsvFile('"Description",Supplier\ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description', 'Supplier']);
  });

  it('should handle whitespace-only headers filtered out', async () => {
    const file = createCsvFile('Description,  ,Supplier\ndata');
    const headers = await extractCsvFileHeaders(file);
    expect(headers).toEqual(['Description', 'Supplier']);
  });
});
