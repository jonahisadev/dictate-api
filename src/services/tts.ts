import OpenAIService from './tts-ai';
import FfmpegService from './tts-ffmpeg';
import { Tiktoken } from 'tiktoken/lite';
import { load } from 'tiktoken/load'
import registry from 'tiktoken/registry.json'
import models from 'tiktoken/model_to_encoding.json'

export interface ConvertTextToSpeechOptions {
  text: string;
  apiKey: string;
  voice?: string;
}

export interface ConvertTextToSpeechResult {
  success: boolean;
  audioBuffer?: Buffer;
  error?: string;
}

/**
 * Converts long text into speech by chunking intelligently and using OpenAI's TTS API.
 * Chunks are concatenated using FFmpeg to create a single audio file.
 */
export async function convertTextToSpeech(options: ConvertTextToSpeechOptions): Promise<ConvertTextToSpeechResult> {
  const { text, apiKey, voice = 'coral' } = options;
  const ffmpeg = new FfmpegService();

  try {
    const encodingName = models['gpt-4o-mini' as keyof typeof models];
    const model = await load(registry[encodingName as keyof typeof registry]);
    const encoder = new Tiktoken(
      model.bpe_ranks,
      model.special_tokens,
      model.pat_str,
    );

    console.log("Loaded text for TTS processing.");

    // Split contents into words
    const words = text.split(' ').map(c => c.trim());
    console.log(words.length, "words found.");

    // Estimate word to token count
    const chunks: string[] = [];
    const targetChunkSize = 1200;

    // Create chunks to process
    while (words.length > targetChunkSize) {
      // Take initial chunk
      const chunk = words.slice(0, targetChunkSize);

      // Backtrack to the last sentence ending
      let n = 1
      while (true) {
        const word = chunk[chunk.length - n]
        if (!word) break;
        const lastChar = word[word.length - 1] as string;
        if (['.', '?', '!'].includes(lastChar)) {
          break;
        }
        n++;
      }

      // Create final chunk, and trim down words array
      const finalChunk = chunk.slice(0, chunk.length - n + 1)

      // Double check token count
      const tokens = encoder.encode(finalChunk.join(' ')).length;
      if (tokens >= 2000) {
        encoder.free();
        return {
          success: false,
          error: `Chunk exceeds token limit after backtrack (tokens=${tokens}).`,
        };
      }

      // Save chunk and trim words
      chunks.push(finalChunk.join(' '));
      words.splice(0, finalChunk.length);
    }

    // Add remaining words as final chunk
    if (words.length > 0) {
      const finalChunk = words.join(' ');
      chunks.push(finalChunk);
    }

    console.log(`Processed chunks (total=${chunks.length}).`);
    encoder.free();

    // Process TTS chunks
    const mapped = chunks.map(async (chunk, i) => {
      return new Promise(async (resolve) => {
        await new Promise(r => queueMicrotask(r));
        console.log(`Processing chunk ${i} for TTS...`);
        const openai = new OpenAIService(apiKey);
        resolve(await openai.tts(chunk, voice));
      })
    });
    const streams = await Promise.all(mapped) as Buffer[];
    console.log("All TTS chunks processed.");

    // If only one chunk, return it directly
    if (streams.length === 1) {
      return {
        success: true,
        audioBuffer: streams[0],
      };
    }

    // Concatenate audio chunks using FFmpeg
    // Note: This will create a temporary output.aac file
    await ffmpeg.concatAudioChunks(streams);

    // Read the concatenated file
    const outputFile = Bun.file('output.aac');
    const audioBuffer = Buffer.from(await outputFile.arrayBuffer());

    // Clean up the output file
    await outputFile.delete();

    return {
      success: true,
      audioBuffer,
    };
  } catch (error) {
    console.error('Error converting text to speech:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
