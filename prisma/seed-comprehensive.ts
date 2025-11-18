import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding comprehensive data...');

  // Clean existing data (in development)
  if (process.env.NODE_ENV !== 'production') {
    console.log('🧹 Cleaning existing data...');
    await prisma.designTagging.deleteMany();
    await prisma.designTag.deleteMany();
    await prisma.designCollectionItem.deleteMany();
    await prisma.designCollection.deleteMany();
    await prisma.designFeedback.deleteMany();
    await prisma.designIteration.deleteMany();
    await prisma.designTemplate.deleteMany();
    await prisma.sigilDesignSpec.deleteMany();
    await prisma.sigilDesignRequest.deleteMany();
  }

  // === TAGS ===
  console.log('Creating tags...');
  const tagGeometric = await prisma.designTag.create({
    data: { name: 'geometric', category: 'style', description: 'Clean, geometric shapes' },
  });

  const tagOrganic = await prisma.designTag.create({
    data: { name: 'organic', category: 'style', description: 'Natural, flowing forms' },
  });

  const tagProfessional = await prisma.designTag.create({
    data: { name: 'professional', category: 'theme', description: 'Corporate and professional' },
  });

  const tagArtistic = await prisma.designTag.create({
    data: { name: 'artistic', category: 'theme', description: 'Creative and expressive' },
  });

  const tagLeadership = await prisma.designTag.create({
    data: { name: 'leadership', category: 'theme', description: 'Leadership and authority' },
  });

  // === TEMPLATES ===
  console.log('Creating templates...');
  const templateTech = await prisma.designTemplate.create({
    data: {
      name: 'Tech Innovator',
      description: 'For developers, engineers, and tech entrepreneurs',
      creatorId: 'system',
      category: 'professional',
      isPublic: true,
      usageCount: 12,
      defaultMotifsJson: [
        { name: 'Circuit Pattern', meaning: 'Connected systems', visualDescription: 'Interconnected nodes' },
        { name: 'Code Brackets', meaning: 'Structure and logic', visualDescription: 'Stylized { } symbols' },
      ],
      defaultColorsJson: [
        { hex: '#0066FF', name: 'Digital Blue', symbolism: 'Technology and innovation' },
        { hex: '#00CC88', name: 'Matrix Green', symbolism: 'Growth and data' },
      ],
      defaultStylesJson: ['geometric', 'modern', 'technical'],
      promptTemplate: 'Create a tech-focused sigil with {{motifs}} and colors representing innovation.',
    },
  });

  const templateArtist = await prisma.designTemplate.create({
    data: {
      name: 'Creative Spirit',
      description: 'For artists, designers, and creative professionals',
      creatorId: 'system',
      category: 'artistic',
      isPublic: true,
      usageCount: 8,
      defaultMotifsJson: [
        { name: 'Flowing Spiral', meaning: 'Creative flow', visualDescription: 'Golden ratio spiral' },
        { name: 'Paint Splash', meaning: 'Expressive energy', visualDescription: 'Abstract splash form' },
      ],
      defaultColorsJson: [
        { hex: '#FF6B6B', name: 'Passionate Red', symbolism: 'Creative fire' },
        { hex: '#4ECDC4', name: 'Aqua Flow', symbolism: 'Fluid creativity' },
      ],
      defaultStylesJson: ['organic', 'flowing', 'vibrant'],
      promptTemplate: 'Create an artistic sigil emphasizing {{values}} with expressive forms.',
    },
  });

  // Tag templates
  await prisma.designTagging.createMany({
    data: [
      { tagId: tagGeometric.id, templateId: templateTech.id },
      { tagId: tagProfessional.id, templateId: templateTech.id },
      { tagId: tagOrganic.id, templateId: templateArtist.id },
      { tagId: tagArtistic.id, templateId: templateArtist.id },
    ],
  });

  // === DESIGN REQUESTS & SPECS ===
  console.log('Creating design requests...');

  // Design 1: The Developer
  const design1 = await prisma.sigilDesignRequest.create({
    data: {
      memberId: 'member-dev-001',
      communityId: 'community-tech',
      status: 'completed',
      contextJson: {
        name: 'Alex the Developer',
        values: ['innovation', 'collaboration', 'continuous learning'],
        preferences: ['geometric', 'modern', 'tech-inspired'],
        description: 'A passionate developer who builds tools to help others',
      },
    },
  });

  await prisma.sigilDesignSpec.create({
    data: {
      requestId: design1.id,
      isLatest: true,
      motifsJson: [
        {
          name: 'Interlocking Hexagons',
          meaning: 'Modular thinking and systematic problem-solving',
          visualDescription: 'Three hexagons in honeycomb pattern',
        },
        {
          name: 'Binary Tree',
          meaning: 'Growth through branching possibilities',
          visualDescription: 'Stylized tree with binary branches',
        },
      ],
      colorPaletteJson: [
        { hex: '#2D3142', name: 'Deep Space', symbolism: 'Depth of knowledge' },
        { hex: '#00B4D8', name: 'Cyber Cyan', symbolism: 'Innovation' },
      ],
      styleKeywordsJson: ['geometric', 'modern', 'technical'],
      descriptionMarkdown: '# The Developer Sigil\n\nRepresents systematic innovation and collaborative learning.',
      aiMetadataJson: { model: 'seed-v1', prompt: 'dev context', generatedAt: new Date().toISOString() },
    },
  });

  // Tag design 1
  await prisma.designTagging.createMany({
    data: [
      { tagId: tagGeometric.id, requestId: design1.id },
      { tagId: tagProfessional.id, requestId: design1.id },
    ],
  });

  // Design 2: The Artist
  const design2 = await prisma.sigilDesignRequest.create({
    data: {
      memberId: 'member-art-002',
      communityId: 'community-creative',
      status: 'completed',
      contextJson: {
        name: 'Luna the Artist',
        values: ['creativity', 'expression', 'harmony'],
        preferences: ['organic', 'flowing', 'nature-inspired'],
        description: 'An artist who finds beauty in natural patterns',
      },
    },
  });

  await prisma.sigilDesignSpec.create({
    data: {
      requestId: design2.id,
      isLatest: true,
      motifsJson: [
        { name: 'Spiral of Creation', meaning: 'Creative growth', visualDescription: 'Golden ratio spiral' },
        { name: 'Blooming Lotus', meaning: 'Transformation', visualDescription: 'Layered lotus petals' },
      ],
      colorPaletteJson: [
        { hex: '#E63946', name: 'Passionate Red', symbolism: 'Creative fire' },
        { hex: '#A8DADC', name: 'Serene Aqua', symbolism: 'Calm flow state' },
      ],
      styleKeywordsJson: ['organic', 'flowing', 'harmonious'],
      descriptionMarkdown: '# The Artist Sigil\n\nEmbodies the organic flow of creativity.',
      aiMetadataJson: { model: 'seed-v1', prompt: 'artist context', generatedAt: new Date().toISOString() },
    },
  });

  await prisma.designTagging.createMany({
    data: [
      { tagId: tagOrganic.id, requestId: design2.id },
      { tagId: tagArtistic.id, requestId: design2.id },
    ],
  });

  // Design 3: The Leader
  const design3 = await prisma.sigilDesignRequest.create({
    data: {
      memberId: 'member-lead-003',
      status: 'completed',
      contextJson: {
        name: 'Jordan the Leader',
        values: ['integrity', 'vision', 'empowerment'],
        preferences: ['bold', 'symmetrical', 'strong'],
        description: 'A leader who empowers others',
      },
    },
  });

  await prisma.sigilDesignSpec.create({
    data: {
      requestId: design3.id,
      isLatest: true,
      motifsJson: [
        { name: 'Mountain Peak', meaning: 'Aspiration and achievement', visualDescription: 'Bold mountain form' },
        { name: 'Radiating Paths', meaning: 'Multiple paths to success', visualDescription: 'Lines from center' },
      ],
      colorPaletteJson: [
        { hex: '#1A1A2E', name: 'Midnight Navy', symbolism: 'Depth of character' },
        { hex: '#E94560', name: 'Vibrant Coral', symbolism: 'Passion for empowering others' },
      ],
      styleKeywordsJson: ['bold', 'geometric', 'strong'],
      descriptionMarkdown: '# The Leader Sigil\n\nRepresents visionary leadership and empowerment.',
      aiMetadataJson: { model: 'seed-v1', prompt: 'leader context', generatedAt: new Date().toISOString() },
    },
  });

  await prisma.designTagging.create({
    data: { tagId: tagLeadership.id, requestId: design3.id },
  });

  // === ITERATIONS ===
  console.log('Creating iterations...');
  await prisma.designIteration.create({
    data: {
      requestId: design1.id,
      versionNumber: 1,
      prompt: 'Make it more minimalist',
      motifsJson: [{ name: 'Single Hexagon', meaning: 'Core focus', visualDescription: 'One central hexagon' }],
      colorPaletteJson: [{ hex: '#000000', name: 'Pure Black', symbolism: 'Simplicity' }],
      styleKeywordsJson: ['minimalist', 'clean'],
      descriptionMarkdown: '# Minimalist Version\n\nSimplified to core essence.',
      aiMetadataJson: { model: 'seed-v1', prompt: 'minimalist iteration', generatedAt: new Date().toISOString() },
    },
  });

  await prisma.designIteration.create({
    data: {
      requestId: design1.id,
      versionNumber: 2,
      prompt: 'Add more vibrant colors',
      motifsJson: [{ name: 'Rainbow Hexagons', meaning: 'Diversity', visualDescription: 'Multi-colored hexagons' }],
      colorPaletteJson: [
        { hex: '#FF6B6B', name: 'Vibrant Red', symbolism: 'Energy' },
        { hex: '#4ECDC4', name: 'Bright Teal', symbolism: 'Innovation' },
      ],
      styleKeywordsJson: ['vibrant', 'energetic'],
      descriptionMarkdown: '# Vibrant Version\n\nEnergetic color palette.',
      aiMetadataJson: { model: 'seed-v1', prompt: 'vibrant iteration', generatedAt: new Date().toISOString() },
      isSelected: true,
    },
  });

  // === FEEDBACK ===
  console.log('Creating feedback...');
  await prisma.designFeedback.createMany({
    data: [
      {
        requestId: design1.id,
        userId: 'user-reviewer-001',
        rating: 5,
        comment: 'Love the geometric precision! Really captures the tech spirit.',
        tags: ['love-it', 'geometric'],
        isPublic: true,
      },
      {
        requestId: design1.id,
        userId: 'user-reviewer-002',
        rating: 4,
        comment: 'Great concept, maybe add one more color for depth?',
        tags: ['good', 'needs-refinement'],
      },
      {
        requestId: design2.id,
        userId: 'user-reviewer-001',
        rating: 5,
        comment: 'The organic flow is beautiful and meaningful.',
        tags: ['love-it', 'artistic'],
        isPublic: true,
      },
    ],
  });

  // === COLLECTIONS ===
  console.log('Creating collections...');
  const collection1 = await prisma.designCollection.create({
    data: {
      name: 'Tech Professionals',
      description: 'Sigils for developers and engineers',
      ownerId: 'curator-001',
      isPublic: true,
    },
  });

  const collection2 = await prisma.designCollection.create({
    data: {
      name: 'Creative Arts',
      description: 'Designs for artists and creators',
      ownerId: 'curator-001',
      isPublic: true,
    },
  });

  // Add items to collections
  await prisma.designCollectionItem.createMany({
    data: [
      { collectionId: collection1.id, requestId: design1.id, order: 0 },
      { collectionId: collection2.id, requestId: design2.id, order: 0 },
      { collectionId: collection1.id, requestId: design3.id, order: 1 },
    ],
  });

  console.log('✅ Comprehensive seed complete!');
  console.log(`   - ${await prisma.designTag.count()} tags`);
  console.log(`   - ${await prisma.designTemplate.count()} templates`);
  console.log(`   - ${await prisma.sigilDesignRequest.count()} design requests`);
  console.log(`   - ${await prisma.designIteration.count()} iterations`);
  console.log(`   - ${await prisma.designFeedback.count()} feedback items`);
  console.log(`   - ${await prisma.designCollection.count()} collections`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
