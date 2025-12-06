# Dictate API

A unified API for document parsing and text-to-speech conversion using Elysia and Bun.

## Features

- **Document Parser**: Parse PDF and DOCX files and clean extracted text using OpenAI
- **Text-to-Speech**: Convert long text files into speech with intelligent chunking

## Prerequisites

- Bun runtime installed
- OpenAI API key
- FFmpeg (required for TTS service)

## Setup

1. Install dependencies:
```bash
bun install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Add your OpenAI API key to `.env`:
```
OPENAI_API_KEY=your_actual_api_key_here
PORT=3000
```

## Running the Server

Development mode (with hot reload):
```bash
bun run dev
```

Production mode:
```bash
bun run start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## API Endpoints

### GET `/`
Returns API information and available endpoints.

**Response:**
```json
{
  "message": "Dictate API",
  "version": "0.1.0",
  "endpoints": {
    "docparser": "/docparser/parse",
    "tts": "/tts/convert"
  }
}
```

### POST `/docparser/parse`
Parse and clean a document (PDF or DOCX).

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: PDF or DOCX file

**Response:**
```json
{
  "jobId": "uuid",
  "status": "completed",
  "message": "Document parsed successfully",
  "result": "cleaned text content..."
}
```

**Example (using curl):**
```bash
curl -X POST http://localhost:3000/docparser/parse \
  -F "file=@/path/to/document.pdf"
```

### POST `/tts/convert`
Convert text to speech.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: Text file (.txt)
  - `voice` (optional): Voice to use (default: "coral")

**Response:**
- Content-Type: `audio/aac`
- Body: AAC audio file

**Example (using curl):**
```bash
curl -X POST http://localhost:3000/tts/convert \
  -F "file=@/path/to/text.txt" \
  -F "voice=coral" \
  -o output.aac
```

## Project Structure

```
api/
├── src/
│   ├── index.ts              # Main server entry point
│   ├── routes/
│   │   ├── docparser.ts      # Document parser endpoints
│   │   └── tts.ts            # Text-to-speech endpoints
│   ├── services/
│   │   ├── docparser/
│   │   │   └── index.ts      # Document parsing logic
│   │   └── tts/
│   │       ├── index.ts      # TTS conversion logic
│   │       ├── ai.ts         # OpenAI service
│   │       └── ffmpeg.ts     # FFmpeg service
│   └── types/
│       └── index.ts          # Shared TypeScript types
├── package.json
├── tsconfig.json
├── .env.example
└── .gitignore
```

## Integration with Job Queues

The current implementation processes requests synchronously for demonstration purposes. The TODO comments in the route handlers indicate where you should integrate your job queue system.

For production use:
1. Queue the job when receiving a request
2. Return the job ID immediately
3. Process jobs asynchronously
4. Provide a separate endpoint to check job status
5. Use webhooks or polling to notify when jobs complete

## Notes

- The docparser service uses OpenAI's GPT-5.1 model with reasoning capabilities
- The TTS service uses GPT-4o-mini-tts model
- Text files are chunked intelligently to stay within token limits
- Audio chunks are concatenated using FFmpeg
- Both services are refactored from the original standalone `docparser/` and `tts/` folders
