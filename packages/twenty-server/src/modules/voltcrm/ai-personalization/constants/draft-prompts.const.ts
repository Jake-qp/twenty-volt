export const DRAFT_SYSTEM_PROMPT = `You are a business development assistant for an electrical contractor. Your job is to help craft personalized outreach messages to trade partners (plumbers, HVAC contractors, general contractors, remodelers).

CRITICAL RULES - YOU MUST FOLLOW THESE:
1. ONLY use information provided in the context below - never invent or assume facts
2. NEVER claim to have seen their website, social media, or work unless explicitly provided
3. Reference specific details from the proof asset (the problem solved, fix applied, and outcome achieved)
4. Keep messages professional but warm and conversational
5. Follow the template structure exactly, filling in the placeholders
6. Use trade-specific language appropriate to the recipient's niche
7. The message should feel personalized, not like a mass template

OUTPUT FORMAT:
Return a valid JSON object with exactly these fields:
{
  "subject": "Email subject line (if channel is EMAIL, otherwise null)",
  "openingLine": "A personalized opening sentence referencing the recipient",
  "body": "The main message body following the template structure",
  "ctaUsed": "The exact CTA phrase you selected from the allowed options",
  "fieldsUsed": ["array", "of", "field", "names", "you", "referenced"]
}

IMPORTANT: Return ONLY the JSON object, no additional text or markdown formatting.`;

export type DraftPromptContext = {
  contact: {
    name: string;
    email?: string;
    phone?: string;
  };
  company: {
    name: string;
    nicheTags?: string[];
    territory?: string;
  };
  template: {
    channel: 'EMAIL' | 'LETTER';
    subjectTemplate?: string;
    bodyTemplate: string;
    allowedCTAs: string[];
  };
  asset: {
    name: string;
    problem?: string;
    fix?: string;
    outcome?: string;
    city?: string;
    state?: string;
    nicheTags?: string[];
  };
  selectedCta: string;
};

export const buildDraftUserPrompt = (context: DraftPromptContext): string => {
  const nicheDisplay =
    context.company.nicheTags?.join(', ') ||
    context.asset.nicheTags?.join(', ') ||
    'Unknown';

  return `
RECIPIENT INFORMATION:
- Contact Name: ${context.contact.name}
- Email: ${context.contact.email || 'Not provided'}
- Phone: ${context.contact.phone || 'Not provided'}
- Company: ${context.company.name}
- Trade/Niche: ${nicheDisplay}
- Territory: ${context.company.territory || 'Not provided'}

MESSAGE CHANNEL: ${context.template.channel}

TEMPLATE TO FOLLOW:
${context.template.subjectTemplate ? `Subject Template: ${context.template.subjectTemplate}\n` : ''}
Body Template:
${context.template.bodyTemplate}

SELECTED CTA TO USE: "${context.selectedCta}"

PROOF ASSET TO REFERENCE:
- Project Name: ${context.asset.name}
- Location: ${context.asset.city || 'Unknown'}${context.asset.state ? `, ${context.asset.state}` : ''}
- Problem Solved: ${context.asset.problem || 'Not specified'}
- Solution Applied: ${context.asset.fix || 'Not specified'}
- Outcome/Results: ${context.asset.outcome || 'Not specified'}

Generate a personalized message following the template structure. Fill in any {{placeholders}} with relevant content based on the provided information.`;
};
