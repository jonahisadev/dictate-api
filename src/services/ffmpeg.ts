import { $ } from 'bun';

class FfmpegService {

  public async concatAudioChunks(chunks: Buffer[]): Promise<void> {
    const fileNames = chunks.map((_, i) => `chunk_${i}.aac`);
    for (let i = 0; i < chunks.length; i++) {
      Bun.write(`chunk_${i}.aac`, chunks[i]!);
    }
    await $`ffmpeg -y -i "concat:${fileNames.join('|')}" -c copy output.aac`
    fileNames.forEach(file => Bun.file(file).delete());
  }

}

export default FfmpegService;
