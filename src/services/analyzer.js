/**
 * Service to analyze resumes using the Anthropic API or high-fidelity mock fallback.
 */

const SYSTEM_PROMPT = `You are an expert recruiter and ATS (Applicant Tracking System) optimization specialist.
Analyze the provided Resume and the optional Job Description, and output a detailed audit in STRIKT JSON format.
Do not write any conversational text before or after the JSON. Only return a valid JSON object.

The output JSON structure MUST be:
{
  "atsScore": number (0 to 100),
  "verdict": {
    "status": "Would shortlist" | "Maybe" | "Reject",
    "reasoning": "Detailed recruiter reasoning here..."
  },
  "sections": {
    "summary": {
      "status": "strong" | "improve" | "missing",
      "feedback": "Feedback description",
      "suggestions": ["specific suggestion 1", "specific suggestion 2"]
    },
    "skills": {
      "status": "strong" | "improve" | "missing",
      "feedback": "Feedback description",
      "suggestions": ["specific suggestion 1", "specific suggestion 2"]
    },
    "experience": {
      "status": "strong" | "improve" | "missing",
      "feedback": "Feedback description",
      "suggestions": ["specific suggestion 1", "specific suggestion 2"]
    },
    "education": {
      "status": "strong" | "improve" | "missing",
      "feedback": "Feedback description",
      "suggestions": ["specific suggestion 1", "specific suggestion 2"]
    }
  },
  "keywordGap": {
    "matching": ["keyword1", "keyword2"],
    "missing": ["missing_keyword1", "missing_keyword2"]
  },
  "actionVerbs": {
    "weakVerbs": [
      { "verb": "weak_verb", "count": 2, "alternatives": ["strong_verb1", "strong_verb2"] }
    ],
    "feedback": "Overall action verb quality audit feedback"
  },
  "formattingWarnings": [
    {
      "type": "date" | "length" | "voice" | "quantification",
      "severity": "amber" | "red",
      "message": "Specific warning message details"
    }
  ],
  "bulletRewrites": [
    {
      "original": "Original weak bullet text found in resume",
      "critique": "Critique on why this bullet is weak (e.g. passive, no numbers, boring)",
      "suggested": "Sleek, professional, quantified rewrite suggestion"
    }
  ]
}

Ensure all suggestions, gap analysis, and bullet rewrites are contextually accurate to the inputs. Keep suggestions professional and actionable.`;

export async function analyzeResume({ resumeText, jobDescriptionText, apiKey, connectionMode }) {
  if (!apiKey || apiKey.trim() === '' || connectionMode === 'demo') {
    // Return high-fidelity mock data with a delay to feel real
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return getMockAnalysis(resumeText, jobDescriptionText);
  }

  // Choose URL based on connection mode
  // 'proxy': local Vite proxy /api/anthropic/v1/messages
  // 'direct': direct call to https://api.anthropic.com/v1/messages
  const endpoint = connectionMode === 'proxy' 
    ? '/api/anthropic/v1/messages' 
    : 'https://api.anthropic.com/v1/messages';

  const userContent = `
=== RESUME ===
${resumeText}

=== JOB DESCRIPTION ===
${jobDescriptionText || "Not provided (optimize for general standard ATS rules)"}
`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-out-of-the-browser': 'true' // Standard header for browser client calls
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        system: SYSTEM_PROMPT,
        messages: [
          { role: 'user', content: userContent }
        ],
        temperature: 0.2
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`API Error: ${response.status} - ${errText || response.statusText}`);
    }

    const result = await response.json();
    const responseText = result.content[0].text;
    
    // Clean JSON from markdown tags if present
    let jsonStr = responseText.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }
    
    return JSON.parse(jsonStr.trim());
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
}

/**
 * Service to execute a quick individual bullet rewrite using Anthropic AI
 */
export async function rewriteBulletWithAI({ bulletText, jobDescriptionText, apiKey, connectionMode }) {
  if (!apiKey || apiKey.trim() === '' || connectionMode === 'demo') {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    // Return a smart mock rewrite
    return `Spearheaded design and deployment of core components, boosting system speed by 35% and reducing developer setup time by 4 hours.`;
  }

  const endpoint = connectionMode === 'proxy' 
    ? '/api/anthropic/v1/messages' 
    : 'https://api.anthropic.com/v1/messages';

  const systemPrompt = `You are a professional resume writer. Rewrite the user's bullet point to make it more impactful, using action verbs and quantifying achievements. If a job description is provided, align the bullet with relevant skills.
Return ONLY a JSON object:
{
  "rewrite": "The rewritten bullet point"
}`;

  const userContent = `
Bullet: ${bulletText}
Job Description: ${jobDescriptionText || "None provided"}
`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-out-of-the-browser': 'true'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        system: systemPrompt,
        messages: [{ role: 'user', content: userContent }],
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`Rewrite failed: ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.content[0].text.trim();
    let jsonStr = text;
    if (jsonStr.startsWith('```json')) jsonStr = jsonStr.slice(7);
    if (jsonStr.endsWith('```')) jsonStr = jsonStr.slice(0, -3);
    const parsed = JSON.parse(jsonStr.trim());
    return parsed.rewrite;
  } catch (err) {
    console.error(err);
    throw err;
  }
}

// Generate realistic mock data based on input text
function getMockAnalysis(resumeText, jobDescriptionText) {
  const jdProvided = !!(jobDescriptionText && jobDescriptionText.trim().length > 10);
  
  // Basic heuristics for mock scores
  let baseScore = 65;
  if (resumeText.toLowerCase().includes("education")) baseScore += 5;
  if (resumeText.toLowerCase().includes("experience") || resumeText.toLowerCase().includes("work")) baseScore += 5;
  if (resumeText.toLowerCase().includes("skills")) baseScore += 5;
  if (resumeText.toLowerCase().includes("summary") || resumeText.toLowerCase().includes("profile")) baseScore += 5;
  
  if (jdProvided) {
    // Add match percentage calculation mock
    baseScore += Math.floor(Math.random() * 10) + 5;
  } else {
    baseScore += Math.floor(Math.random() * 5);
  }
  
  const finalScore = Math.min(baseScore, 98);
  
  let status = "Maybe";
  let reasoning = "The resume covers standard areas but lacks quantification and exhibits minor keyword gaps for modern tech stacks.";
  if (finalScore >= 85) {
    status = "Would shortlist";
    reasoning = "Strong presence of quantified achievements, clear layout, and excellent matching keyword density for the specified domain.";
  } else if (finalScore < 60) {
    status = "Reject";
    reasoning = "Critical structural components are weak or missing, action verbs are passive, and formatting/quantification warnings are prevalent.";
  }

  // Keywords gap lists
  const commonKeywords = ["React", "JavaScript", "TypeScript", "Node.js", "Python", "AWS", "CI/CD", "Docker", "Git", "Agile", "SQL", "APIs", "REST", "Testing"];
  const selectedMatching = commonKeywords.filter((_, i) => i % 2 === 0).slice(0, 5);
  const selectedMissing = jdProvided 
    ? ["Kubernetes", "GraphQL", "System Design", "Microservices", "Next.js"].slice(0, 3)
    : ["Quantification of metrics", "Cloud Deployment (AWS/GCP)", "Automated Testing (Jest/Cypress)"];

  return {
    atsScore: finalScore,
    verdict: {
      status,
      reasoning
    },
    sections: {
      summary: {
        status: resumeText.toLowerCase().includes("summary") || resumeText.toLowerCase().includes("profile") ? "strong" : "missing",
        feedback: resumeText.toLowerCase().includes("summary") 
          ? "Professional summary is present and clearly states core competencies." 
          : "Professional summary is missing. Recruiters spend 6 seconds scanning; a summary hooks them immediately.",
        suggestions: resumeText.toLowerCase().includes("summary")
          ? ["Avoid generic adjectives like 'hardworking' or 'passionate'.", "Elevate with a value proposition statement."]
          : ["Draft a 3-line summary containing your title, years of experience, and top 2 accomplishments."]
      },
      skills: {
        status: resumeText.toLowerCase().includes("skills") ? "strong" : "improve",
        feedback: resumeText.toLowerCase().includes("skills")
          ? "Skills section is well-categorized but could align better with the job requirements."
          : "Skills are hard to find. We recommend grouping them into Technical, Tools, and Core Competencies.",
        suggestions: [
          "Group skills logically (e.g. Languages, Frameworks, Tools) to aid recruiter scanning.",
          "Prioritize keywords that exactly match the target job description to pass automated ATS filters."
        ]
      },
      experience: {
        status: "improve",
        feedback: "Experience section exists, but points are task-oriented rather than result-oriented. Only 15% of your bullet points contain quantified metrics.",
        suggestions: [
          "Apply the Google X-Y-Z formula: 'Accomplished [X], as measured by [Y], by doing [Z]'.",
          "Ensure every job entry includes a clear location, date range, and title."
        ]
      },
      education: {
        status: resumeText.toLowerCase().includes("education") ? "strong" : "missing",
        feedback: resumeText.toLowerCase().includes("education")
          ? "Education listings are clean and properly placed at the bottom (appropriate for experienced professionals)."
          : "Education details are missing or unrecognized by the scanner.",
        suggestions: ["List degree name, institution, and graduation year.", "Exclude GPA unless it is above 3.5 or you are a fresh graduate."]
      }
    },
    keywordGap: {
      matching: selectedMatching,
      missing: selectedMissing
    },
    actionVerbs: {
      weakVerbs: [
        { verb: "helped", count: 3, alternatives: ["facilitated", "orchestrated", "collaborated on"] },
        { verb: "responsible for", count: 2, alternatives: ["spearheaded", "directed", "executed"] },
        { verb: "managed", count: 4, alternatives: ["guided", "steered", "piloted", "championed"] }
      ],
      feedback: "You repeat 'managed' and 'helped' frequently. Swapping these for powerful action verbs increases impact by 40%."
    },
    formattingWarnings: [
      {
        type: "quantification",
        severity: "red",
        message: "Lack of metrics: Only a few bullets use numbers. Add percentages, dollar amounts, or timelines to substantiate claims."
      },
      {
        type: "voice",
        severity: "amber",
        message: "Passive voice: Detected passive sentence structure ('was tasked with', 'assisted in') which reduces perceived leadership."
      },
      {
        type: "length",
        severity: "amber",
        message: "Long bullet points: Several bullets exceed 2 lines. Break them down to maintain readability."
      }
    ],
    bulletRewrites: [
      {
        original: "Responsible for fixing bugs and improving UI performance in the main app.",
        critique: "Lacks impact, starts with weak 'Responsible for' phrasing, and provides no measurable outcomes.",
        suggested: "Resolved 40+ high-priority user interface bugs, improving overall React application render speeds by 24%."
      },
      {
        original: "Worked on a team that built the new customer portal using React.",
        critique: "Fails to highlight individual contribution or size of project.",
        suggested: "Collaborated in an Agile team of 6 developers to construct a premium customer portal, scaling user onboarding to 10k+ active clients."
      }
    ]
  };
}
