/**
 * Jira Google Docs/Presentations Detector and Extractor
 * Automatically detects and extracts content from Google Docs/Presentations
 * referenced in Jira ticket descriptions, comments, and attachments
 */

const { extractDocument } = require('./document-extractor');

/**
 * Regex patterns for Google Docs and Presentations URLs
 */
const GOOGLE_DOC_PATTERN = /https:\/\/docs\.google\.com\/document\/d\/([a-zA-Z0-9-_]+)/g;
const GOOGLE_PRESENTATION_PATTERN = /https:\/\/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9-_]+)/g;

/**
 * Detect all Google Docs/Presentations URLs in Jira ticket data
 * @param {Object} jiraIssue - Jira issue object from mcp_atlassian tool
 * @returns {Object} { urls: Array, sources: Object } deduplicated URLs with their sources
 */
function detectGoogleDocUrls(jiraIssue) {
  const urlSources = new Map(); // Track URL -> [sources]

  // 1. Search in description
  if (jiraIssue.description) {
    const docMatches = jiraIssue.description.match(GOOGLE_DOC_PATTERN) || [];
    const presentationMatches = jiraIssue.description.match(GOOGLE_PRESENTATION_PATTERN) || [];

    docMatches.forEach(url => {
      if (!urlSources.has(url)) urlSources.set(url, []);
      urlSources.get(url).push('Description (Google Doc)');
    });

    presentationMatches.forEach(url => {
      if (!urlSources.has(url)) urlSources.set(url, []);
      urlSources.get(url).push('Description (Google Presentation)');
    });
  }

  // 2. Search in comments
  if (jiraIssue.comments && Array.isArray(jiraIssue.comments)) {
    jiraIssue.comments.forEach((comment, index) => {
      const commentText = comment.body || '';
      const docMatches = commentText.match(GOOGLE_DOC_PATTERN) || [];
      const presentationMatches = commentText.match(GOOGLE_PRESENTATION_PATTERN) || [];

      docMatches.forEach(url => {
        if (!urlSources.has(url)) urlSources.set(url, []);
        urlSources.get(url).push(`Comment #${index + 1} (Google Doc)`);
      });

      presentationMatches.forEach(url => {
        if (!urlSources.has(url)) urlSources.set(url, []);
        urlSources.get(url).push(`Comment #${index + 1} (Google Presentation)`);
      });
    });
  }

  // 3. Search in attachments (check attachment URLs and descriptions)
  if (jiraIssue.fields && jiraIssue.fields.attachment && Array.isArray(jiraIssue.fields.attachment)) {
    jiraIssue.fields.attachment.forEach((attachment) => {
      // Check attachment description/filename for embedded Google URLs
      const attachmentInfo = `${attachment.filename || ''} ${attachment.jiraContentType || ''}`;
      const docMatches = attachmentInfo.match(GOOGLE_DOC_PATTERN) || [];
      const presentationMatches = attachmentInfo.match(GOOGLE_PRESENTATION_PATTERN) || [];

      docMatches.forEach(url => {
        if (!urlSources.has(url)) urlSources.set(url, []);
        urlSources.get(url).push(`Attachment: ${attachment.filename} (Google Doc)`);
      });

      presentationMatches.forEach(url => {
        if (!urlSources.has(url)) urlSources.set(url, []);
        urlSources.get(url).push(`Attachment: ${attachment.filename} (Google Presentation)`);
      });
    });
  }

  // 4. Search in custom fields (if available)
  if (jiraIssue.fields) {
    Object.entries(jiraIssue.fields).forEach(([fieldKey, fieldValue]) => {
      if (typeof fieldValue === 'string') {
        const docMatches = fieldValue.match(GOOGLE_DOC_PATTERN) || [];
        const presentationMatches = fieldValue.match(GOOGLE_PRESENTATION_PATTERN) || [];

        docMatches.forEach(url => {
          if (!urlSources.has(url)) urlSources.set(url, []);
          urlSources.get(url).push(`Custom Field: ${fieldKey} (Google Doc)`);
        });

        presentationMatches.forEach(url => {
          if (!urlSources.has(url)) urlSources.set(url, []);
          urlSources.get(url).push(`Custom Field: ${fieldKey} (Google Presentation)`);
        });
      }
    });
  }

  // Convert Map to array format
  const urls = Array.from(urlSources.keys());
  const sources = {};
  urlSources.forEach((sourceList, url) => {
    sources[url] = sourceList;
  });

  return { urls, sources };
}

/**
 * Extract content from detected Google Docs/Presentations
 * @param {Object} jiraIssue - Jira issue object
 * @param {Object} env - Environment variables { TRIMBLE_CLIENT_ID, TRIMBLE_CLIENT_SECRET, TRIMBLE_OAUTH_SCOPE }
 * @returns {Promise<Object>} { success: boolean, documents: Object, errors: Array }
 */
async function extractAllDocuments(jiraIssue, env) {
  const { urls, sources } = detectGoogleDocUrls(jiraIssue);

  const result = {
    urls,
    sources,
    documents: {},
    errors: [],
    summary: {
      detected: urls.length,
      extracted: 0,
      failed: 0
    }
  };

  // Check if environment variables are available
  if (!env.TRIMBLE_CLIENT_ID || !env.TRIMBLE_CLIENT_SECRET) {
    result.errors.push({
      type: 'CONFIG_ERROR',
      message: 'Missing OAuth environment variables: TRIMBLE_CLIENT_ID, TRIMBLE_CLIENT_SECRET',
      note: 'Google Docs extraction skipped. Configure environment variables to enable.'
    });
    return result;
  }

  // Extract each document
  for (const url of urls) {
    try {
      const sourceList = sources[url] || [];
      const content = await extractDocument(url, env);

      result.documents[url] = {
        content,
        sources: sourceList,
        extractedAt: new Date().toISOString(),
        status: 'success'
      };

      result.summary.extracted++;
    } catch (error) {
      result.errors.push({
        type: 'EXTRACTION_ERROR',
        url,
        sources: sources[url] || [],
        message: error.message,
        note: 'Manual review required. Check URL accessibility and OAuth permissions.'
      });

      result.documents[url] = {
        sources: sources[url] || [],
        status: 'failed',
        error: error.message
      };

      result.summary.failed++;
    }
  }

  result.success = result.summary.failed === 0;
  return result;
}

/**
 * Format extracted documents for Requirement Brief
 * @param {Object} extractionResult - Result from extractAllDocuments()
 * @returns {string} Markdown section for Requirement Brief
 */
function formatDocumentsSection(extractionResult) {
  if (extractionResult.urls.length === 0) {
    return '';
  }

  let markdown = '## Attached Documents\n\n';

  if (extractionResult.summary.extracted > 0) {
    markdown += `✅ Successfully extracted **${extractionResult.summary.extracted}** document(s):\n\n`;

    Object.entries(extractionResult.documents).forEach(([url, docData]) => {
      if (docData.status === 'success') {
        markdown += `### Document: ${url}\n\n`;
        markdown += `**Sources:** ${docData.sources.join(', ')}\n\n`;
        markdown += `**Extracted Content:**\n\n`;
        markdown += `\`\`\`\n${docData.content.text || JSON.stringify(docData.content, null, 2)}\n\`\`\`\n\n`;
      }
    });
  }

  if (extractionResult.summary.failed > 0) {
    markdown += `⚠️ Failed to extract **${extractionResult.summary.failed}** document(s):\n\n`;

    extractionResult.errors.forEach(error => {
      if (error.type === 'EXTRACTION_ERROR') {
        markdown += `- **${error.url}** (from: ${error.sources.join(', ')})\n`;
        markdown += `  - Error: ${error.message}\n`;
        markdown += `  - ${error.note}\n\n`;
      }
    });
  }

  if (extractionResult.errors.some(e => e.type === 'CONFIG_ERROR')) {
    markdown += `⚠️ **Configuration Issue:**\n`;
    extractionResult.errors.filter(e => e.type === 'CONFIG_ERROR').forEach(error => {
      markdown += `- ${error.message}\n`;
      markdown += `  - ${error.note}\n`;
    });
    markdown += '\n';
  }

  return markdown;
}

module.exports = {
  detectGoogleDocUrls,
  extractAllDocuments,
  formatDocumentsSection,
  GOOGLE_DOC_PATTERN,
  GOOGLE_PRESENTATION_PATTERN
};
