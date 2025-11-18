import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Seed Design 1: The Developer
  const design1 = await prisma.sigilDesignRequest.create({
    data: {
      memberId: 'member-dev-001',
      communityId: 'community-tech',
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
      motifsJson: [
        {
          name: 'Interlocking Hexagons',
          meaning: 'Modular thinking and systematic problem-solving',
          visualDescription:
            'Three hexagons arranged in a honeycomb pattern, representing structured code architecture',
        },
        {
          name: 'Binary Tree',
          meaning: 'Growth through decision-making and branching possibilities',
          visualDescription:
            'A stylized tree where branches split into binary paths, merging organic and digital forms',
        },
        {
          name: 'Open Source Star',
          meaning: 'Collaborative contribution and shared knowledge',
          visualDescription:
            'An eight-pointed star with open center, symbolizing accessibility and openness',
        },
      ],
      colorPaletteJson: [
        {
          hex: '#2D3142',
          name: 'Deep Space',
          symbolism: 'Depth of knowledge and the infinite possibilities of code',
        },
        {
          hex: '#4F5D75',
          name: 'Slate Blue',
          symbolism: 'Calm focus and methodical thinking',
        },
        {
          hex: '#00B4D8',
          name: 'Cyber Cyan',
          symbolism: 'Innovation and digital creativity',
        },
        {
          hex: '#90E0EF',
          name: 'Sky Blue',
          symbolism: 'Clarity of thought and clear communication',
        },
      ],
      styleKeywordsJson: ['geometric', 'modern', 'technical', 'balanced'],
      descriptionMarkdown: `# The Developer's Sigil

## Overview
This sigil represents Alex's identity as a developer who values **systematic innovation** and **collaborative learning**.

## Core Symbolism

### Interlocking Hexagons
The hexagonal structure represents modular, well-architected code. Like well-designed software components, these shapes fit together perfectly, creating a strong and flexible foundation.

### Binary Tree
Merging natural growth with computational logic, this motif shows how every decision leads to new possibilities. It represents the developer's journey of continuous learning and branching expertise.

### Open Source Star
The star with an open center symbolizes the philosophy of sharing knowledge. It represents contribution to the greater community and the belief that the best solutions are built together.

## Color Significance
- **Deep Space**: Represents the vast potential of technology and the depth of expertise
- **Slate Blue**: Brings calm, methodical thinking to problem-solving
- **Cyber Cyan**: Embodies the energy of innovation and digital creation
- **Sky Blue**: Ensures clarity in communication and documentation

## Integration
This design works as a personal brand, avatar, or digital identity marker. The geometric nature translates well to various formats, from social media avatars to conference badges.`,
      aiMetadataJson: {
        model: 'seed-data-v1',
        prompt: 'Manually crafted seed data for developer persona',
        generatedAt: new Date().toISOString(),
      },
    },
  });

  // Seed Design 2: The Artist
  const design2 = await prisma.sigilDesignRequest.create({
    data: {
      memberId: 'member-art-002',
      communityId: 'community-creative',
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
      motifsJson: [
        {
          name: 'Spiral of Creation',
          meaning: 'Continuous creative growth and the natural flow of ideas',
          visualDescription:
            'A golden ratio spiral starting from a central point, expanding outward with organic curves',
        },
        {
          name: 'Blooming Lotus',
          meaning: 'Transformation and the unfolding of artistic vision',
          visualDescription:
            'Stylized lotus petals arranged in layers, each representing a stage of creative development',
        },
        {
          name: 'Flowing Ribbons',
          meaning: 'The interconnection of different art forms and influences',
          visualDescription:
            'Interweaving ribbons that dance and flow, creating harmony through movement',
        },
      ],
      colorPaletteJson: [
        {
          hex: '#E63946',
          name: 'Passionate Red',
          symbolism: 'Creative fire and bold expression',
        },
        {
          hex: '#F1FAEE',
          name: 'Canvas White',
          symbolism: 'Infinite potential and pure possibility',
        },
        {
          hex: '#A8DADC',
          name: 'Serene Aqua',
          symbolism: 'Calm flow state and peaceful creation',
        },
        {
          hex: '#457B9D',
          name: 'Deep Ocean',
          symbolism: 'Depth of emotion and intuitive understanding',
        },
      ],
      styleKeywordsJson: ['organic', 'flowing', 'natural', 'harmonious'],
      descriptionMarkdown: `# The Artist's Sigil

## Overview
Luna's sigil embodies the **organic flow of creativity** and the **transformative power of art**.

## Core Symbolism

### Spiral of Creation
Following the golden ratio found throughout nature, this spiral represents the natural unfolding of creative ideas. It shows how art grows from a single point of inspiration into expansive expression.

### Blooming Lotus
Each petal represents a different aspect of artistic growth - from initial inspiration to technical skill to emotional expression. The lotus traditionally symbolizes transformation, perfect for an artist's journey.

### Flowing Ribbons
These interweaving forms show how different influences, techniques, and inspirations come together in artistic work. They dance and flow like brushstrokes, creating harmony through movement.

## Color Significance
- **Passionate Red**: The fire of creative drive and bold artistic choices
- **Canvas White**: The potential of the blank canvas, ready for creation
- **Serene Aqua**: The calm, meditative state of flow during creation
- **Deep Ocean**: Emotional depth and intuitive artistic understanding

## Integration
This design captures the essence of artistic identity through organic forms that can be rendered in any medium - from digital avatars to physical artwork to textile designs.`,
      aiMetadataJson: {
        model: 'seed-data-v1',
        prompt: 'Manually crafted seed data for artist persona',
        generatedAt: new Date().toISOString(),
      },
    },
  });

  // Seed Design 3: The Leader
  const design3 = await prisma.sigilDesignRequest.create({
    data: {
      memberId: 'member-lead-003',
      contextJson: {
        name: 'Jordan the Leader',
        values: ['integrity', 'vision', 'empowerment'],
        preferences: ['bold', 'symmetrical', 'strong'],
        description: 'A leader who empowers others to achieve their potential',
      },
    },
  });

  await prisma.sigilDesignSpec.create({
    data: {
      requestId: design3.id,
      motifsJson: [
        {
          name: 'Mountain Peak',
          meaning: 'Aspiration, achievement, and guiding others to heights',
          visualDescription:
            'A bold, geometric mountain peak centered in the design, representing unwavering purpose',
        },
        {
          name: 'Radiating Paths',
          meaning: 'Multiple paths to success and empowering different journeys',
          visualDescription:
            'Lines radiating from the center like paths on a map, each leading to different destinations',
        },
        {
          name: 'Shield of Values',
          meaning: 'Protection of principles and steadfast integrity',
          visualDescription:
            'A geometric shield shape that frames the other elements, providing structure and protection',
        },
      ],
      colorPaletteJson: [
        {
          hex: '#1A1A2E',
          name: 'Midnight Navy',
          symbolism: 'Depth of character and serious purpose',
        },
        {
          hex: '#16213E',
          name: 'Royal Blue',
          symbolism: 'Trust, wisdom, and leadership',
        },
        {
          hex: '#E94560',
          name: 'Vibrant Coral',
          symbolism: 'Passion for empowering others',
        },
        {
          hex: '#F4F4F4',
          name: 'Platinum',
          symbolism: 'Clarity of vision and transparent communication',
        },
      ],
      styleKeywordsJson: ['bold', 'geometric', 'symmetrical', 'strong'],
      descriptionMarkdown: `# The Leader's Sigil

## Overview
Jordan's sigil represents **visionary leadership** grounded in **integrity and empowerment**.

## Core Symbolism

### Mountain Peak
The central mountain represents the leader's role in guiding others to achieve great heights. It's bold and unmistakable, just as clear leadership should be. The peak symbolizes both achievement and aspiration.

### Radiating Paths
Unlike a single narrow path, these radiating lines show that great leaders recognize there are many ways to succeed. Each person's journey is unique, and a true leader empowers each individual path.

### Shield of Values
The shield provides the framework - the core values and principles that protect and guide. It represents integrity that doesn't waver, creating safety for others to grow and take risks.

## Color Significance
- **Midnight Navy**: Depth of character and unwavering commitment
- **Royal Blue**: Traditional leadership, wisdom, and trust
- **Vibrant Coral**: The passionate energy of empowering others
- **Platinum**: Clear, transparent communication and honest vision

## Integration
This design works powerfully as a leadership brand, organizational symbol, or personal emblem. Its symmetry and strength translate well to formal contexts while maintaining inspirational appeal.`,
      aiMetadataJson: {
        model: 'seed-data-v1',
        prompt: 'Manually crafted seed data for leadership persona',
        generatedAt: new Date().toISOString(),
      },
    },
  });

  console.log('✅ Seeded 3 design requests with specs');
  console.log(`   - ${design1.id}: The Developer`);
  console.log(`   - ${design2.id}: The Artist`);
  console.log(`   - ${design3.id}: The Leader`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
