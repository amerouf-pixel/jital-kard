import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IMAGE_MODEL = 'gemini-3.1-flash-lite-image';

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractImageDataUrl(response: unknown): string | null {
  const candidates = (response as { candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> } }> })?.candidates;
  const parts = candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType ?? 'image/png';
      return `data:${mime};base64,${part.inlineData.data}`;
    }
  }
  return null;
}

function formatGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
    return {
      status: 403,
      code: 'API_KEY_ERROR',
      message: 'Clé API Gemini invalide ou autorisation refusée. Vérifiez la clé dans Settings > Secrets.',
    };
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: 'Quota Gemini temporairement atteint. Vérifiez votre clé API facturable dans Settings > Secrets ou réessayez plus tard.',
    };
  }
  if (lower.includes('404') || lower.includes('not_found')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'Le modèle image Gemini configuré est indisponible. Réessayez ultérieurement.',
    };
  }
  return {
    status: 500,
    code: 'GENERATION_FAILED',
    message: 'Échec de la génération d’image IA. Veuillez réessayer dans un instant.',
  };
}

function sanitizeText(value: unknown, maxLength = 120): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLength);
}

const STYLE_DIRECTIONS: Record<string, string> = {
  'luxe-maroc':
    'Moroccan architectural luxury inspired by JITAL-KARD Atlas craftsmanship: ultra-subtle geometric Zellige mosaic relief along the outer borders, deep obsidian slate velvet depth, brushed 24k gold filigree accents and rich Majorelle cobalt light reflections.',
  minimaliste:
    'Architectural Swiss minimalism: refined dark matte stoneware texture, razor-thin hairline light beam, serene negative space, understated luxury finish.',
  'degrade-moderne':
    'Contemporary editorial silk-glass gradient: smooth liquid light waves, deep luminous depth, subtle satin sheen with modern fintech polish.',
  geometrique:
    'Precision contemporary geometric art: clean intersecting architectural planes, subtle faceted glass prisms along the periphery, balanced symmetry.',
  'neon-cyberpunk':
    'High-craft futuristic dark studio: controlled cybernetic light trails along the far edges, anodized dark titanium surface, crisp luminous edge glow without clutter.',
  nature:
    'Organic architectural serenity: refined dark botanical mineral textures, Atlas cedarwood and slate stone tones, soft natural rim illumination.',
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: IMAGE_MODEL });
  });

  // Engine 1: Text-to-image background generation (2 distinct 16:9 variants)
  app.post('/api/generate-backgrounds', async (req, res) => {
    const ai = getGenAI();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        message: 'La clé GEMINI_API_KEY n’est pas configurée côté serveur.',
      });
      return;
    }

    const jobTitle = sanitizeText(req.body?.jobTitle, 100) || 'Executive Consultant';
    const brandColors = sanitizeText(req.body?.brandColors, 80) || 'Majorelle Blue and Gold';
    const styleKey = sanitizeText(req.body?.style, 40) || 'luxe-maroc';
    const styleDirective = STYLE_DIRECTIONS[styleKey] || STYLE_DIRECTIONS['luxe-maroc'];

    const baseRules = [
      `Design a premium 16:9 horizontal digital business card background tailored to the profession: "${jobTitle}".`,
      `Color palette: ${brandColors} layered on a deep, refined dark canvas for high readability.`,
      `Artistic direction: ${styleDirective}`,
      'CRITICAL COMPOSITION RULES:',
      '- Keep the central 65% of the frame calm, smooth, low-contrast, and uncluttered so white and gold typography placed over it stays effortlessly readable.',
      '- Push all decorative textures, geometric motifs, and light reflections softly toward the outer corners and margins.',
      '- STRICTLY NO text, NO letters, NO words, NO numbers, NO watermarks, NO logos, NO icons, NO human faces, NO silhouettes, and NO people anywhere in the image.',
      '- Ultra-crisp 4K commercial studio aesthetic, cohesive lighting, zero artifacts.',
    ].join('\n');

    const promptA = `${baseRules}\nVariation A: Structured architectural composition with refined corner accents and directional soft rim lighting.`;
    const promptB = `${baseRules}\nVariation B: Atmospheric fluid depth with diagonal silky light dispersion and subtle crystalline perimeter shimmer.`;

    try {
      const [respA, respB] = await Promise.all([
        ai.models.generateContent({
          model: IMAGE_MODEL,
          contents: { parts: [{ text: promptA }] },
          config: {
            imageConfig: {
              aspectRatio: '16:9',
            },
          },
        }),
        ai.models.generateContent({
          model: IMAGE_MODEL,
          contents: { parts: [{ text: promptB }] },
          config: {
            imageConfig: {
              aspectRatio: '16:9',
            },
          },
        }),
      ]);

      const variantA = extractImageDataUrl(respA);
      const variantB = extractImageDataUrl(respB);
      const variants = [variantA, variantB].filter((v): v is string => Boolean(v));

      if (variants.length === 0) {
        res.status(502).json({
          code: 'EMPTY_IMAGE_RESPONSE',
          message: 'Le modèle IA n’a renvoyé aucune image. Veuillez réessayer.',
        });
        return;
      }

      res.json({ variants });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({
        code: formatted.code,
        message: formatted.message,
      });
    }
  });

  // Engine 2: Multimodal futuristic holographic card with embedded user portrait
  app.post('/api/generate-futuristic-card', async (req, res) => {
    const ai = getGenAI();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        message: 'La clé GEMINI_API_KEY n’est pas configurée côté serveur.',
      });
      return;
    }

    const firstName = sanitizeText(req.body?.firstName, 60);
    const lastName = sanitizeText(req.body?.lastName, 60);
    const jobTitle = sanitizeText(req.body?.jobTitle, 90);
    const brandColors = sanitizeText(req.body?.brandColors, 80) || 'Majorelle Blue and Gold';
    const styleKey = sanitizeText(req.body?.style, 40) || 'luxe-maroc';
    const photoDataUrl = typeof req.body?.photoBase64 === 'string' ? req.body.photoBase64 : '';

    if (!photoDataUrl.startsWith('data:image/')) {
      res.status(400).json({
        code: 'PHOTO_REQUIRED',
        message: 'Veuillez importer une photo de profil avant de générer la carte futuriste IA.',
      });
      return;
    }

    const match = photoDataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({
        code: 'INVALID_IMAGE_FORMAT',
        message: 'Format d’image non pris en charge. Utilisez une photo PNG, JPG ou WEBP.',
      });
      return;
    }

    const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const base64Data = match[2];
    const fullName = [firstName, lastName].filter(Boolean).join(' ') || 'JITAL-KARD Member';
    const cleanTitle = jobTitle || 'Digital Specialist';
    const styleDirective = STYLE_DIRECTIONS[styleKey] || STYLE_DIRECTIONS['luxe-maroc'];

    const prompt = [
      'Create an ultra-premium 16:9 futuristic digital business card crafted from frosted holographic glass and dark brushed obsidian metal.',
      `Harmonize the entire card design with these brand colors: ${brandColors}, and artistic direction: ${styleDirective}`,
      'PORTRAIT INTEGRATION (LEFT SIDE):',
      '- Faithfully preserve the exact facial identity, features, expression, and likeness of the person from the attached reference photo.',
      '- Seamlessly integrate their clean, studio-lit portrait on the LEFT third of the horizontal holographic glass card inside a sleek luminous circular or arched glass portrait frame with subtle edge lighting.',
      'TYPOGRAPHY (RIGHT SIDE ONLY):',
      '- On the RIGHT side of the card, render ONLY the following exact text cleanly, legibly, and accurately spelled in refined modern sans-serif typography:',
      `  Line 1 (large bold crisp white): ${fullName}`,
      `  Line 2 (medium elegant accent color): ${cleanTitle}`,
      'STRICT NEGATIVE CONSTRAINTS:',
      '- Display ZERO other text, NO fake phone numbers, NO fake emails, NO random icons, NO QR codes, NO gibberish characters, and NO watermarks.',
      '- The card should fill the 16:9 frame edge-to-edge cleanly as a finished luxury digital business card design.',
    ].join('\n');

    try {
      const response = await ai.models.generateContent({
        model: IMAGE_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: '16:9',
          },
        },
      });

      const cardImage = extractImageDataUrl(response);
      if (!cardImage) {
        res.status(502).json({
          code: 'EMPTY_IMAGE_RESPONSE',
          message: 'Le modèle IA n’a pas pu générer la carte futuriste. Réessayez.',
        });
        return;
      }

      res.json({ cardImage });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({
        code: formatted.code,
        message: formatted.message,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JITAL-KARD server running on http://localhost:${PORT}`);
  });
}

startServer();
