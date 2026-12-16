// OpenAI client used exclusively for image generation (gpt-image). Text +
// vision still go through Claude — OpenAI here only handles pixels.
//
// The getter throws with a clear message when OPENAI_API_KEY is missing so
// API routes can catch it and fall back to the Claude SVG path instead of
// erroring with a generic "internal server error".

import OpenAI from 'openai';

let client: OpenAI | null = null;

export function hasOpenAI(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function getOpenAI(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

// dall-e-3 was retired by OpenAI; gpt-image models return the image bytes
// inline as base64 (no hosted URL), so callers get a Buffer to persist.
export const IMAGE_MODEL = 'gpt-image-2';

export type ImageSize = '1024x1024' | '1536x1024' | '1024x1536';
export type ImageQuality = 'low' | 'medium' | 'high';

export async function generateImage(opts: {
  prompt: string;
  size: ImageSize;
  quality: ImageQuality;
}): Promise<Buffer | null> {
  const res = await getOpenAI().images.generate({
    model: IMAGE_MODEL,
    prompt: opts.prompt,
    n: 1,
    size: opts.size,
    quality: opts.quality,
  });
  const b64 = res.data?.[0]?.b64_json;
  return b64 ? Buffer.from(b64, 'base64') : null;
}
