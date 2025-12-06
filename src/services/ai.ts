import OpenAI from "openai";

class OpenAIService {

  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      apiKey: apiKey,
    });
  }

  async tts(prompt: string, voice: string): Promise<Buffer> {
    const aac = await this.openai.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: voice,
      input: prompt,
      response_format: 'aac',
      instructions: `
        Speak clearly and at a moderate pace. You should have an warm but academic tone.
        Avoid long pauses between sentences. Do not pronounce special characters.
        Take longer pauses between paragraphs.
        `,
    });

    return Buffer.from(await aac.arrayBuffer());
  }

}

export default OpenAIService;
