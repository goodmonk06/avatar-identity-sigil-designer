/**
 * Notification Adapter Interface
 * Allows plugging in different notification mechanisms
 */
export interface INotificationAdapter {
  name: string;
  sendDesignCompleted(options: {
    userId: string;
    designId: string;
    designName: string;
  }): Promise<void>;

  sendFeedbackReceived(options: {
    userId: string;
    designId: string;
    feedbackFrom: string;
  }): Promise<void>;

  sendCollectionShared(options: {
    userId: string;
    collectionId: string;
    collectionName: string;
    sharedBy: string;
  }): Promise<void>;
}

/**
 * No-op notification adapter (default)
 */
export class NoOpNotificationAdapter implements INotificationAdapter {
  name = 'noop';

  async sendDesignCompleted(): Promise<void> {
    // No-op
  }

  async sendFeedbackReceived(): Promise<void> {
    // No-op
  }

  async sendCollectionShared(): Promise<void> {
    // No-op
  }
}

/**
 * Console notification adapter (for development)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  name = 'console';

  async sendDesignCompleted(options: {
    userId: string;
    designId: string;
    designName: string;
  }): Promise<void> {
    console.log('[Notification] Design completed:', options);
  }

  async sendFeedbackReceived(options: {
    userId: string;
    designId: string;
    feedbackFrom: string;
  }): Promise<void> {
    console.log('[Notification] Feedback received:', options);
  }

  async sendCollectionShared(options: {
    userId: string;
    collectionId: string;
    collectionName: string;
    sharedBy: string;
  }): Promise<void> {
    console.log('[Notification] Collection shared:', options);
  }
}

class NotificationAdapterRegistry {
  private adapters: Map<string, INotificationAdapter> = new Map();
  private activeAdapter: INotificationAdapter;

  constructor() {
    const defaultAdapter = new NoOpNotificationAdapter();
    this.adapters.set(defaultAdapter.name, defaultAdapter);
    this.activeAdapter = defaultAdapter;
  }

  register(adapter: INotificationAdapter) {
    this.adapters.set(adapter.name, adapter);
  }

  use(name: string) {
    const adapter = this.adapters.get(name);
    if (!adapter) {
      throw new Error(`Notification adapter "${name}" not found`);
    }
    this.activeAdapter = adapter;
  }

  get(): INotificationAdapter {
    return this.activeAdapter;
  }

  list(): string[] {
    return Array.from(this.adapters.keys());
  }
}

export const notificationRegistry = new NotificationAdapterRegistry();

// Register console adapter for development
if (process.env.NODE_ENV === 'development') {
  notificationRegistry.register(new ConsoleNotificationAdapter());
  notificationRegistry.use('console');
}
