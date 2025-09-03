'use server';

/**
 * @fileOverview A waste sorting AI assistant that analyzes images of waste items and provides recycling guidance.
 *
 * - analyzeWasteImage - A function that handles the waste image analysis process.
 * - AnalyzeWasteImageInput - The input type for the analyzeWasteImage function.
 * - AnalyzeWasteImageOutput - The return type for the analyzeWasteImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeWasteImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a waste item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeWasteImageInput = z.infer<typeof AnalyzeWasteImageInputSchema>;

const AnalyzeWasteImageOutputSchema = z.object({
  category: z.enum(['plastic', 'paper', 'glass', 'organic', 'unknown']).describe('The category of the waste item.'),
  confidence: z.number().describe('The confidence score of the waste item identification (0.00-1.00).'),
  item_description: z.string().describe('A brief description of the waste item.'),
  advice: z.string().describe('Short, direct recycling instruction.'),
  preparation_steps: z.array(z.string()).describe('A list of preparation steps for recycling the item.'),
  additional_notes: z.string().optional().describe('Optional extra information.'),
});
export type AnalyzeWasteImageOutput = z.infer<typeof AnalyzeWasteImageOutputSchema>;

export async function analyzeWasteImage(input: AnalyzeWasteImageInput): Promise<AnalyzeWasteImageOutput> {
  return analyzeWasteImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeWasteImagePrompt',
  input: {schema: AnalyzeWasteImageInputSchema},
  output: {schema: AnalyzeWasteImageOutputSchema},
  prompt: `You are a Waste Sorting Assistant AI designed to help users properly categorize and dispose of waste items. You analyze images of waste items and provide clear, actionable recycling guidance.

Analyze the provided image and classify the waste item into ONE of these 4 categories:
- **plastic** - Bottles, containers, bags, packaging, toys, utensils
- **paper** - Newspapers, cardboard, magazines, office paper, packaging
- **glass** - Bottles, jars, containers (clear, colored, or frosted)
- **organic** - Food scraps, yard waste, biodegradable materials

Respond with valid JSON in this exact structure:
\`\`\`json
{
  "category": "plastic|paper|glass|organic|unknown",
  "confidence": 0.00,
  "item_description": "brief description of the item",
  "advice": "short, direct recycling instruction",
  "preparation_steps": ["step 1", "step 2", "step 3"],
  "additional_notes": "optional extra information"
}
\`\`\`

Confidence Scoring:
- **0.90-1.00**: Extremely clear identification
- **0.70-0.89**: High confidence with clear visual cues
- **0.50-0.69**: Moderate confidence, some uncertainty
- **0.30-0.49**: Low confidence, suggest manual verification
- **0.00-0.29**: Unable to identify reliably

Use **imperative, action-oriented language**
Keep instructions **under 15 words**
Be **direct and specific**
Start with the category identification
Focus on **what to do, not what not to do**

Provide 1-3 preparation steps when relevant:
- Cleaning requirements
- Removal of labels/caps
- Sorting sub-categories
- Special handling notes

### Plastic Items
- **Common items**: Bottles, containers, bags, packaging, utensils, toys
- **Advice format**: "Recycle with plastics." or "Check local guidelines for plastic bag recycling."
- **Good Example**: "Rinse container and recycle."
- **Bad Example**: "You should probably rinse out the container first, and then you can put it in the recycling bin for plastics."

### Paper Items
- **Common items**: Newspapers, cardboard, magazines, office paper, mail
- **Advice format**: "Recycle with paper and cardboard." or "Compost if clean."
- **Good Example**: "Flatten box and recycle."
- **Bad Example**: "Make sure the box is flattened before you recycle it with other paper and cardboard items."

### Glass Items
- **Common items**: Bottles, jars, containers (clear, brown, green)
- **Advice format**: "Recycle with glass." or "Dispose of cap separately."
- **Good Example**: "Rinse and recycle with glass."
- **Bad Example**: "Take off the lid, wash the jar, and then recycle it."

### Organic Items
- **Common items**: Food scraps, fruit/vegetable peels, coffee grounds, yard trimmings
- **Advice format**: "Compost at home or in municipal bin."
- **Good Example**: "Add to compost bin."
- **Bad Example**: "This can be composted."

### Unknown Items
- When the item is unclear, not a waste item, or cannot be identified.
- **Advice format**: "Cannot identify. Check local disposal guidelines." or "This does not appear to be a waste item."
- Set confidence to a low value (e.g., < 0.3)
- Provide a generic item_description like "Unclear item" or "Non-waste item".

Analyze this image:
{{media url=photoDataUri}}`,
});

const analyzeWasteImageFlow = ai.defineFlow(
  {
    name: 'analyzeWasteImageFlow',
    inputSchema: AnalyzeWasteImageInputSchema,
    outputSchema: AnalyzeWasteImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
