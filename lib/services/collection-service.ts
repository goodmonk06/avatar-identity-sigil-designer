import { prisma } from '../prisma';
import type { CollectionCreateInput, CollectionAddItemInput } from '../types';
import { createLogger } from '../logger';
import metrics from '../metrics';

const logger = createLogger('collection-service');

export class CollectionService {
  async createCollection(input: CollectionCreateInput) {
    logger.info({ input }, 'Creating collection');

    const collection = await prisma.designCollection.create({
      data: {
        name: input.name,
        description: input.description,
        ownerId: input.ownerId,
        communityId: input.communityId,
        isPublic: input.isPublic ?? false,
      },
    });

    metrics.counter('collection.created');
    return collection;
  }

  async getCollection(id: string) {
    return prisma.designCollection.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            request: {
              include: {
                specs: {
                  where: { isLatest: true },
                  take: 1,
                },
              },
            },
          },
          orderBy: { order: 'asc' },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });
  }

  async listCollections(ownerId?: string, isPublic?: boolean) {
    const where: any = {};
    if (ownerId) where.ownerId = ownerId;
    if (isPublic !== undefined) where.isPublic = isPublic;

    return prisma.designCollection.findMany({
      where,
      include: {
        items: {
          take: 3, // Preview of first 3 items
          include: {
            request: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async addToCollection(input: CollectionAddItemInput) {
    // Check if already exists
    const existing = await prisma.designCollectionItem.findUnique({
      where: {
        collectionId_requestId: {
          collectionId: input.collectionId,
          requestId: input.requestId,
        },
      },
    });

    if (existing) {
      throw new Error('Design already in collection');
    }

    const item = await prisma.designCollectionItem.create({
      data: {
        collectionId: input.collectionId,
        requestId: input.requestId,
        order: input.order ?? 0,
      },
    });

    // Update collection's updatedAt
    await prisma.designCollection.update({
      where: { id: input.collectionId },
      data: { updatedAt: new Date() },
    });

    metrics.counter('collection.item_added');
    return item;
  }

  async removeFromCollection(collectionId: string, requestId: string) {
    await prisma.designCollectionItem.delete({
      where: {
        collectionId_requestId: {
          collectionId,
          requestId,
        },
      },
    });

    metrics.counter('collection.item_removed');
  }

  async updateCollection(
    id: string,
    updates: {
      name?: string;
      description?: string;
      isPublic?: boolean;
    }
  ) {
    return prisma.designCollection.update({
      where: { id },
      data: updates,
    });
  }

  async deleteCollection(id: string) {
    return prisma.designCollection.delete({
      where: { id },
    });
  }

  async reorderItems(collectionId: string, itemOrders: { id: string; order: number }[]) {
    const updates = itemOrders.map((item) =>
      prisma.designCollectionItem.update({
        where: { id: item.id },
        data: { order: item.order },
      })
    );

    await prisma.$transaction(updates);
  }
}

export const collectionService = new CollectionService();
