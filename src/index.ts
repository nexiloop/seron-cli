export { AIService } from './services/ai-service.js';
export { ConfigService } from './services/config.js';
export { AIModel, ChatMessage, ChatResponse, AVAILABLE_MODELS } from './services/ai-models.js';

// Re-export commands for programmatic use
export { setupCommand } from './commands/setup.js';
export { chatCommand } from './commands/chat.js';
export { modelsCommand } from './commands/models.js';
export { configCommand } from './commands/config.js';