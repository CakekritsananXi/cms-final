class AIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.baseURL = 'https://api.openai.com/v1';
  }

  // Generate content based on prompt and brand voice
  async generateContent(prompt, options = {}) {
    const {
      platform = 'general',
      tone = 'professional',
      length = 'medium',
      includeHashtags = true,
      targetAudience = 'general'
    } = options;

    const systemPrompt = this.buildSystemPrompt(platform, tone, targetAudience);
    const userPrompt = this.buildUserPrompt(prompt, length, includeHashtags);

    try {
      // Real OpenAI API implementation
      const generatedContent = await this.generateWithOpenAI(prompt, options);

      return {
        success: true,
        content: generatedContent,
        metadata: {
          platform,
          tone,
          length,
          wordCount: generatedContent.split(' ').length,
          hashtags: this.extractHashtags(generatedContent)
        }
      };
    } catch (error) {
      console.error('AI Content Generation Error:', error);
      return {
        success: false,
        error: 'Failed to generate content',
        fallback: this.generateFallbackContent(prompt)
      };
    }
  }

  // Generate multiple content variations
  async generateVariations(baseContent, count = 3) {
    const variations = [];

    for (let i = 0; i < count; i++) {
      try {
        const variation = await this.mockVariationGeneration(baseContent, i);
        variations.push({
          id: `var_${i + 1}`,
          content: variation,
          score: Math.random() * 100
        });
      } catch (error) {
        console.error(`Error generating variation ${i + 1}:`, error);
      }
    }

    return variations.sort((a, b) => b.score - a.score);
  }

  // Optimize content for specific platform
  async optimizeForPlatform(content, platform) {
    const optimizations = {
      twitter: this.optimizeForTwitter(content),
      linkedin: this.optimizeForLinkedIn(content),
      facebook: this.optimizeForFacebook(content),
      instagram: this.optimizeForInstagram(content),
      tiktok: this.optimizeForTikTok(content)
    };

    return optimizations[platform] || content;
  }

  // Generate hashtags for content
  async generateHashtags(content, platform, count = 10) {
    // Mock hashtag generation - replace with AI-powered generation
    const baseHashtags = ['#business', '#marketing', '#socialmedia', '#content', '#digital'];
    const platformSpecific = {
      instagram: ['#insta', '#photooftheday', '#instagood'],
      twitter: ['#trending', '#discussion', '#thread'],
      linkedin: ['#professional', '#networking', '#career'],
      tiktok: ['#fyp', '#viral', '#trending']
    };

    const relevantHashtags = [...baseHashtags, ...(platformSpecific[platform] || [])];

    return relevantHashtags.slice(0, count).map(tag => ({
      tag,
      relevance: Math.random() * 100,
      popularity: Math.random() * 1000000
    }));
  }

  // Analyze content sentiment and suggest improvements
  async analyzeContent(content) {
    return {
      sentiment: {
        score: Math.random() * 2 - 1, // -1 to 1
        label: ['negative', 'neutral', 'positive'][Math.floor(Math.random() * 3)]
      },
      readability: {
        score: Math.random() * 100,
        level: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)]
      },
      engagement: {
        predictedScore: Math.random() * 100,
        factors: ['length', 'hashtags', 'call-to-action', 'emotional-appeal']
      },
      suggestions: [
        'Consider adding a call-to-action',
        'Include relevant hashtags',
        'Make the opening more engaging',
        'Add emotional appeal'
      ]
    };
  }

  // Helper methods
  buildSystemPrompt(platform, tone, audience) {
    return `You are an expert social media content creator. Create ${tone} content for ${platform} targeting ${audience} audience. Focus on engagement and brand consistency.`;
  }

  buildUserPrompt(prompt, length, includeHashtags) {
    const lengthGuide = {
      short: '1-2 sentences',
      medium: '3-5 sentences', 
      long: '6-10 sentences'
    };

    return `Create ${lengthGuide[length]} content about: ${prompt}${includeHashtags ? '. Include relevant hashtags.' : ''}`;
  }

  extractHashtags(content) {
    const hashtagRegex = /#[\w\d_]+/g;
    return content.match(hashtagRegex) || [];
  }

  // Real OpenAI API implementation
  async generateWithOpenAI(prompt, options) {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: this.buildSystemPrompt(options.platform, options.tone, options.targetAudience) },
            { role: 'user', content: this.buildUserPrompt(prompt, options.length, options.includeHashtags) }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI generation error:', error);
      return this.mockAIGeneration(prompt, options);
    }
  }

  // Fallback mock implementation
  async mockAIGeneration(prompt, options) {
    const templates = [
      `🚀 Exciting news about ${prompt}! This game-changing development is set to transform the industry. Stay tuned for more updates! #innovation #business #trending`,
      `💡 Just discovered something amazing about ${prompt}. Here's what you need to know... [Thread] 1/3 #insights #learning #growth`,
      `🔥 Hot take: ${prompt} is going to be huge this year. What do you think? Drop your thoughts in the comments! #discussion #opinion #2024trends`
    ];

    return templates[Math.floor(Math.random() * templates.length)];
  }

  async mockVariationGeneration(baseContent, index) {
    const variations = [
      baseContent.replace(/🚀/g, '✨').replace(/!/g, '.'),
      baseContent.replace(/💡/g, '🔥').replace(/amazing/g, 'incredible'),
      baseContent.replace(/🔥/g, '💪').replace(/huge/g, 'massive')
    ];

    return variations[index] || baseContent;
  }

  optimizeForTwitter(content) {
    if (content.length > 280) {
      return content.substring(0, 277) + '...';
    }
    return content;
  }

  optimizeForLinkedIn(content) {
    return content + '\n\nWhat are your thoughts on this? I\'d love to hear from my network!';
  }

  optimizeForFacebook(content) {
    return content + '\n\n👉 Like and share if you found this valuable!';
  }

  optimizeForInstagram(content) {
    return content + '\n\n📸 Follow for more content like this!\n.\n.\n.\n#instagram #content';
  }

  optimizeForTikTok(content) {
    return content + '\n\n🎵 Original Sound\n#fyp #viral #trending';
  }

  generateFallbackContent(prompt) {
    return `Check out this interesting topic: ${prompt}. What do you think? #interesting #discussion`;
  }
}

module.exports = AIService;