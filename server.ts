import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Increase body parsing limit for base64 images
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Helper to check if API key exists and initialize Gemini
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required. Please check your secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// API Endpoint 1: Civic Grievance Intake Analysis
// -------------------------------------------------------------
app.post('/api/analyze-intake', async (req, res) => {
  try {
    const { description, categorySuggestion, imageBase64, imageMimeType } = req.body;

    if (!description) {
      res.status(400).json({ error: 'Description is required' });
      return;
    }

    const ai = getGeminiClient();

    // Setup contents for multi-modal model
    const parts: any[] = [];
    
    let promptText = `
You are an expert Indian Civic Operations Intake Classifier agent (Setu Intake Agent).
Analyze the citizen grievance description and optional image below.
Assess its authenticity, verify if the claims match any uploaded image (spam/fraud check), suggest the proper municipal category, assess recommended severity, estimate an SLA resolution time in days, and generate a concise 5-8 word title.

Municipal Categories:
- 'Potholes' (Road cracks, deep asphalt holes, manhole depressions)
- 'Sewage & Drainage' (Manhole overflow, stinking sludge pools, underground blocks)
- 'Waterlogging' (Flooding, monsoon water logging on streets, submerged lanes)
- 'Garbage Pile' (Unregulated plastic heaps, debris dumping, foul smell piles)
- 'Street Light' (Dark streets, broken poles, dead sodium/LED lights)
- 'Water Disruption' (No municipal water, supply leaks, brown/contaminated water)

SLA Guidelines (Municipal standards):
- Waterlogging & Flooding: 3 days (emergency status)
- Sewage & Drainage: 5 days (health threat)
- Water Disruption: 5 days (vital resource)
- Street Light: 7 days
- Garbage Pile: 10 days
- Potholes: 10 days

Citizen Grievance Description:
"${description}"

Category Suggested by Reporter (use this to cross-reference or override if reasonable, else correct it): "${categorySuggestion || 'None'}"

If an image is attached, verify if the image contents support the reporter's claim. If the image depicts something completely unrelated (e.g. food, scenery, internet memes, clean street) but the description claims a disaster, flag this as image-mismatch and drop the trust score to under 15%. If no image is attached, evaluate trust purely on description detail (max trust score for text-only is 85%).
`;

    parts.push({ text: promptText });

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType || 'image/jpeg',
          data: imageBase64,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['title', 'category', 'trustScore', 'claimVsImageAnalysis', 'recommendedSeverity', 'slaDurationDays'],
          properties: {
            title: {
              type: Type.STRING,
              description: 'A concise, professional title for the civic issue (5-8 words max), e.g. "Overflowing Sewage Drain near Maharaja Park".',
            },
            category: {
              type: Type.STRING,
              description: 'The selected category. Must be exactly one of: "Potholes", "Sewage & Drainage", "Waterlogging", "Garbage Pile", "Street Light", "Water Disruption".',
            },
            trustScore: {
              type: Type.INTEGER,
              description: 'Integer from 0 to 100. Lower than 15 if image is uploaded but doesn\'t match description at all (spam). Max 85 for text-only reports. Max 100 for high-clarity matched image reports.',
            },
            claimVsImageAnalysis: {
              type: Type.STRING,
              description: 'A professional explanation of the image-vs-claim check. Describe what is visible in the photo and if it confirms the text description.',
            },
            recommendedSeverity: {
              type: Type.STRING,
              description: 'Recommended urgency of the issue. Must be exactly one of: "low", "medium", "high", "critical".',
            },
            slaDurationDays: {
              type: Type.INTEGER,
              description: 'Target days to resolve under standard municipal CPGRAMS SLA.',
            },
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text?.trim() || '{}');
    res.json(parsedData);
  } catch (err: any) {
    console.error('Error in analyze-intake:', err);
    res.status(500).json({ error: err.message || 'Intake analysis failed' });
  }
});

// -------------------------------------------------------------
// API Endpoint 2: Resolution Proof Verification (Before vs After)
// -------------------------------------------------------------
app.post('/api/verify-resolution', async (req, res) => {
  try {
    const { 
      description, 
      beforeImageBase64, 
      beforeImageMimeType,
      afterImageBase64, 
      afterImageMimeType 
    } = req.body;

    if (!description || !afterImageBase64) {
      res.status(400).json({ error: 'Description and After Image are required' });
      return;
    }

    const ai = getGeminiClient();

    const parts: any[] = [];
    
    let promptText = `
You are the "Resolution Verification Agent" of the Setu Civic Operations Platform.
The municipal government / contractor claims they have resolved a citizen grievance.
They uploaded an "after" image as proof of resolution.
The citizen had originally uploaded a "before" image (if available) and described the issue.

Citizen's original description: "${description}"

Compare the images.
Your primary job is to detect "Fake Fixes".
A Fake Fix occurs when:
1. The "after" image is identical to the "before" image (unresolved, re-uploaded same file).
2. The "after" image is of a completely different location that doesn't share any landmarks, pavements, background poles, or building facades.
3. The "after" image is blurry, black, or random garbage (obscuring truth).
4. The "after" image still shows the problem active (e.g. sewage still spilling, hole still open, pile still present, but contractor claims it is fixed).

Provide a highly critical, impartial civic audit. Output:
1. isFakeFix (boolean)
2. matchPercentage (0 to 100 rating of how well the issue is actually resolved and matches the location of the complaint)
3. explanation (2-3 sentences explaining exactly what is observed in before/after images, whether the fix is robust or fraudulent)
4. status (should be "verified" if resolved, or "rejected" if a fake fix is caught)
`;

    parts.push({ text: promptText });

    // Include Before Image if available
    if (beforeImageBase64 && beforeImageBase64.length > 100) {
      parts.push({
        inlineData: {
          mimeType: beforeImageMimeType || 'image/jpeg',
          data: beforeImageBase64,
        },
      });
    }

    // Include After Image
    parts.push({
      inlineData: {
        mimeType: afterImageMimeType || 'image/jpeg',
        data: afterImageBase64,
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['isFakeFix', 'matchPercentage', 'explanation', 'status'],
          properties: {
            isFakeFix: {
              type: Type.BOOLEAN,
              description: 'Whether the government uploaded a fake fix or falsified proof of resolution.',
            },
            matchPercentage: {
              type: Type.INTEGER,
              description: '0 to 100 score reflecting confidence that the fix is authentic and fully resolves the original complaint.',
            },
            explanation: {
              type: Type.STRING,
              description: 'Clear, authoritative explanation auditing the before vs after visuals. Name specific elements like bitumen quality, rubble removal, sewage stains, etc.',
            },
            status: {
              type: Type.STRING,
              description: 'Must be exactly "verified" (authentic resolution) or "rejected" (fraudulent or incomplete fix caught).',
            },
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text?.trim() || '{}');
    res.json(parsedData);
  } catch (err: any) {
    console.error('Error in verify-resolution:', err);
    res.status(500).json({ error: err.message || 'Resolution verification failed' });
  }
});

// -------------------------------------------------------------
// API Endpoint 3: Predictive City Intelligence Forecast
// -------------------------------------------------------------
app.post('/api/predictive-intelligence', async (req, res) => {
  try {
    const { activeGrievances, monsoonForecastText } = req.body;

    const ai = getGeminiClient();

    let promptText = `
You are the "Predictive City Intelligence Engine" for Setu.
Bengaluru is currently facing monsoon rain conditions.
Analyze the weather forecast and the existing drainage/sewage grievance distribution across sectors below to identify predictive waterlogging risk areas, estimate risks, and provide recommended actions.

Monsoon Forecast/Conditions:
"${monsoonForecastText || 'Heavy precipitation (60-80mm expected) in next 48 hours.'}"

Active Grievances logged in the platform:
${JSON.stringify(activeGrievances || [], null, 2)}

Provide sector-by-sector flooding risk predictions. Target prominent Bengaluru sectors like Koramangala, Indiranagar, HSR Layout, Whitefield, and Malleshwaram.
Provide an overall city-level risk and sector-by-sector details.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['lastUpdated', 'overallRisk', 'monsoonIntensity', 'sectors'],
          properties: {
            lastUpdated: {
              type: Type.STRING,
              description: 'ISO Date string.',
            },
            overallRisk: {
              type: Type.STRING,
              description: 'The overall city-level flooding risk. Must be: "low", "medium", "high".',
            },
            monsoonIntensity: {
              type: Type.STRING,
              description: 'Summarized monsoon alert title.',
            },
            sectors: {
              type: Type.ARRAY,
              description: 'Sector specific waterlogging predictions.',
              items: {
                type: Type.OBJECT,
                required: ['sector', 'riskLevel', 'probability', 'description', 'recommendedAction'],
                properties: {
                  sector: {
                    type: Type.STRING,
                    description: 'Name of the neighborhood (e.g. "Koramangala 4th Block").',
                  },
                  riskLevel: {
                    type: Type.STRING,
                    description: 'Must be exactly: "low", "medium", "high".',
                  },
                  probability: {
                    type: Type.INTEGER,
                    description: 'Percentage probability (0 to 100).',
                  },
                  description: {
                    type: Type.STRING,
                    description: 'Reasoning detailing how active sewage blockages combined with runoff will cause flooding in this sector.',
                  },
                  recommendedAction: {
                    type: Type.STRING,
                    description: 'Highly actionable preemptive measure (e.g. "Pre-position BWSSB suction pump and clear curbside debris").',
                  },
                },
              },
            },
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text?.trim() || '{}');
    res.json(parsedData);
  } catch (err: any) {
    console.error('Error in predictive-intelligence:', err);
    res.status(500).json({ error: err.message || 'Predictive analysis failed' });
  }
});

// -------------------------------------------------------------
// Health check and Server Setup
// -------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', keyConfigured: !!process.env.GEMINI_API_KEY });
});

// Vite / static file serving logic
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Setu Server] Listening on http://localhost:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error('Failed to start server:', err);
});
