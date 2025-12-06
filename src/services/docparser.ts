import { OpenAI } from 'openai';
import { parseOfficeAsync } from 'officeparser';

export interface ParseDocumentOptions {
  filePath: string;
  apiKey: string;
}

export interface ParseDocumentResult {
  success: boolean;
  cleanedText?: string;
  error?: string;
}

/**
 * Parses an office document (PDF, DOCX, PPTX) and cleans the extracted text using OpenAI.
 * Removes citations, references to images/tables/figures, biographical info, and formatting artifacts.
 */
export async function parseDocument(options: ParseDocumentOptions): Promise<ParseDocumentResult> {
  const { filePath, apiKey } = options;

  const openai = new OpenAI({
    apiKey,
  });

  try {
    console.log("Parsing file:", filePath);
    const parsedContent = await parseOfficeAsync(filePath);
    console.log("File parsed successfully.");

    console.log("Sending content to OpenAI for cleaning...");
    const { output_text: result } = await openai.responses.create({
      model: "gpt-5.1",
      reasoning: {
        effort: "low"
      },
      instructions: `
      Clean up this document by doing the following:
        1. Remove any citations from the text
        2. Remove any references to images, tables, or figures
        3. Remove any biographical information about authors
        4. Remove any artifacts of formatting such as "Page X of Y"

      The output must be only the cleaned text without any additional commentary or summarization
      `,
      input: parsedContent
    });
    console.log("Received cleaned content from OpenAI.");

    return {
      success: true,
      cleanedText: result,
    };
  } catch (error) {
    console.error('Error parsing file:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
