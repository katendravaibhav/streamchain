import * as tf from '@tensorflow/tfjs';
import * as nsfwjs from 'nsfwjs';

export interface ModerationResult {
  riskScore: number; // 0-100
  categories: {
    nsfw: number;
    violence: number;
    hateSpeech: number;
  };
  isApproved: boolean;
  requiresReview: boolean;
  labels: string[];
}

let nsfwModel: nsfwjs.NSFWJS | null = null;

/**
 * Initialize NSFW model
 */
export async function initNSFWModel(): Promise<void> {
  if (!nsfwModel) {
    try {
      nsfwModel = await nsfwjs.load();
      console.log('NSFW model loaded successfully');
    } catch (error) {
      console.error('Failed to load NSFW model:', error);
      throw error;
    }
  }
}

/**
 * Analyze image/video frame for NSFW content
 */
export async function analyzeNSFW(
  imageElement: HTMLImageElement | HTMLVideoElement
): Promise<{ score: number; predictions: any[] }> {
  if (!nsfwModel) {
    await initNSFWModel();
  }

  if (!nsfwModel) {
    throw new Error('NSFW model not loaded');
  }

  const predictions = await nsfwModel.classify(imageElement);
  
  // Calculate NSFW score (0-100)
  const nsfwScore = predictions.reduce((score, pred) => {
    if (['Porn', 'Sexy', 'Hentai'].includes(pred.className)) {
      return score + pred.probability * 100;
    }
    return score;
  }, 0);

  return {
    score: Math.min(100, nsfwScore),
    predictions,
  };
}

/**
 * Analyze video for NSFW content (samples frames)
 */
export async function analyzeVideo(videoFile: File): Promise<{ score: number }> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.muted = true;
    video.preload = 'metadata';

    video.onloadedmetadata = async () => {
      const duration = video.duration;
      const sampleCount = 5; // Sample 5 frames
      let totalScore = 0;

      try {
        for (let i = 0; i < sampleCount; i++) {
          const time = (duration / (sampleCount + 1)) * (i + 1);
          video.currentTime = time;

          await new Promise<void>((seekResolve) => {
            video.onseeked = () => seekResolve();
          });

          const { score } = await analyzeNSFW(video);
          totalScore += score;
        }

        const avgScore = totalScore / sampleCount;
        resolve({ score: avgScore });
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(video.src);
      }
    };

    video.onerror = () => {
      reject(new Error('Failed to load video'));
    };

    video.src = URL.createObjectURL(videoFile);
  });
}

/**
 * Analyze text for hate speech and inappropriate content
 */
export async function analyzeText(text: string): Promise<{ score: number; flags: string[] }> {
  const lowerText = text.toLowerCase();
  const flags: string[] = [];
  let score = 0;

  // Simple keyword-based detection (in production, use a proper NLP model)
  const hateSpeechKeywords = [
    'hate', 'kill', 'die', 'racist', 'sexist', 
    'slur', 'offensive', 'violence'
  ];

  const spamKeywords = [
    'click here', 'buy now', 'free money', 'get rich',
    'subscribe', 'follow me'
  ];

  // Check for hate speech
  hateSpeechKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      score += 20;
      flags.push('hate_speech');
    }
  });

  // Check for spam
  let spamCount = 0;
  spamKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      spamCount++;
    }
  });

  if (spamCount >= 2) {
    score += 15;
    flags.push('spam');
  }

  // Check for excessive caps
  const capsPercentage = (text.replace(/[^A-Z]/g, '').length / text.length) * 100;
  if (capsPercentage > 50 && text.length > 10) {
    score += 10;
    flags.push('excessive_caps');
  }

  // Check for excessive punctuation
  const punctuationCount = (text.match(/[!?]{2,}/g) || []).length;
  if (punctuationCount > 3) {
    score += 10;
    flags.push('excessive_punctuation');
  }

  return {
    score: Math.min(100, score),
    flags: [...new Set(flags)],
  };
}

/**
 * Comprehensive content moderation
 */
export async function moderateContent(
  videoFile?: File,
  title?: string,
  description?: string
): Promise<ModerationResult> {
  const categories = {
    nsfw: 0,
    violence: 0,
    hateSpeech: 0,
  };

  const labels: string[] = [];

  // Analyze video if provided
  if (videoFile) {
    try {
      const { score } = await analyzeVideo(videoFile);
      categories.nsfw = score;
      
      if (score > 30) {
        labels.push('NSFW');
      }
    } catch (error) {
      console.error('Video analysis failed:', error);
    }
  }

  // Analyze title
  if (title) {
    const titleAnalysis = await analyzeText(title);
    categories.hateSpeech = Math.max(categories.hateSpeech, titleAnalysis.score);
    labels.push(...titleAnalysis.flags);
  }

  // Analyze description
  if (description) {
    const descAnalysis = await analyzeText(description);
    categories.hateSpeech = Math.max(categories.hateSpeech, descAnalysis.score);
    labels.push(...descAnalysis.flags);
  }

  // Calculate overall risk score
  const riskScore = Math.max(
    categories.nsfw,
    categories.violence,
    categories.hateSpeech
  );

  // Determine approval status
  const isApproved = riskScore < 30;
  const requiresReview = riskScore >= 30 && riskScore < 70;
  
  return {
    riskScore,
    categories,
    isApproved,
    requiresReview,
    labels: [...new Set(labels)],
  };
}

/**
 * Get content rating based on moderation results
 */
export function getContentRating(result: ModerationResult): string {
  if (result.riskScore < 10) return 'G'; // General audiences
  if (result.riskScore < 20) return 'PG'; // Parental guidance
  if (result.riskScore < 40) return 'PG-13'; // Parents strongly cautioned
  if (result.riskScore < 60) return 'R'; // Restricted
  return 'NC-17'; // Adults only
}

/**
 * Generate content warnings
 */
export function generateWarnings(result: ModerationResult): string[] {
  const warnings: string[] = [];

  if (result.categories.nsfw > 30) {
    warnings.push('Mature Content');
  }
  if (result.categories.violence > 30) {
    warnings.push('Violence');
  }
  if (result.categories.hateSpeech > 30) {
    warnings.push('Sensitive Topics');
  }
  if (result.labels.includes('spam')) {
    warnings.push('Promotional Content');
  }

  return warnings;
}
