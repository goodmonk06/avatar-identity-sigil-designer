# Avatar & Sigil Designer

**AI-Powered Symbolic Identity Designer for Members and Communities**

メンバーごとのアバター・シンボル・紋章をAIで提案し、アイデンティティ表現を支援するシジル・デザイナー。

## Overview

The Avatar & Sigil Designer is a fullstack Next.js application that generates meaningful symbolic design specifications for individuals and communities. Rather than directly creating visual assets, it produces **structured symbolic specifications** (motifs, colors, style keywords, and detailed descriptions) that can be used as input for various design tools and AI image generators.

### Key Features

- 🎨 **Symbolic Motif Generation**: AI-generated meaningful symbols based on personal values and context
- 🎨 **Color Palette Design**: Curated colors with symbolic meanings
- 📝 **Rich Descriptions**: Detailed markdown explanations of symbolism and integration
- 💾 **Persistent Storage**: PostgreSQL database with Prisma ORM
- 🔌 **RESTful API**: Clean API endpoints for integration
- 🌐 **Modern UI**: Next.js App Router with Tailwind CSS
- 🐳 **Docker Support**: Easy local development with Docker Compose

## Architecture

### Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS
- **Backend**: Next.js API Routes, TypeScript
- **Database**: PostgreSQL 16, Prisma ORM
- **AI/LLM**: OpenAI GPT-4o (configurable)
- **Infrastructure**: Docker, Docker Compose

### Domain Model

```typescript
// Design Request - User's input and context
SigilDesignRequest {
  id: string
  memberId: string
  communityId?: string
  requestedAt: DateTime
  contextJson: {
    name?: string
    values?: string[]
    preferences?: string[]
    description?: string
  }
}

// Design Specification - AI-generated symbolic spec
SigilDesignSpec {
  id: string
  requestId: string
  motifsJson: SigilMotif[]      // Symbolic elements
  colorPaletteJson: ColorSymbol[] // Colors with meanings
  styleKeywordsJson: string[]    // Style descriptors
  descriptionMarkdown: string    // Full explanation
  aiMetadataJson: AIMetadata     // Generation metadata
  createdAt: DateTime
}
```

### Data Structures

```typescript
// Symbolic Motif
interface SigilMotif {
  name: string;              // e.g., "Tree of Knowledge"
  meaning: string;           // Symbolic meaning
  visualDescription: string; // How it should look
}

// Color with Symbolism
interface ColorSymbol {
  hex: string;     // e.g., "#2E5090"
  name: string;    // e.g., "Deep Azure"
  symbolism: string; // What it represents
}
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- OpenAI API key (optional - will use mock data if not provided)

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd avatar-identity-sigil-designer
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY="your-api-key-here"
```

4. **Run the setup script**

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

This will:
- Start PostgreSQL in Docker
- Run database migrations
- Generate Prisma client

5. **Seed the database (optional)**

```bash
npm run db:seed
```

6. **Start the development server**

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Usage

### Web Interface

1. **Create a New Design**
   - Navigate to `/designs/new`
   - Fill in member context (name, values, preferences)
   - Submit to generate a symbolic specification

2. **View Designs**
   - Browse all designs at `/designs`
   - Click on a design to see full specification
   - Export JSON specification for use in other tools

### API Endpoints

#### Create Design Request

```bash
POST /api/designs
Content-Type: application/json

{
  "memberId": "user-123",
  "communityId": "community-abc",
  "context": {
    "name": "Alex the Developer",
    "values": ["innovation", "collaboration"],
    "preferences": ["geometric", "modern"],
    "description": "A passionate developer..."
  }
}
```

Response:
```json
{
  "success": true,
  "data": {
    "request": { /* SigilDesignRequest */ },
    "spec": { /* SigilDesignSpec */ }
  }
}
```

#### List All Designs

```bash
GET /api/designs
GET /api/designs?memberId=user-123
GET /api/designs?communityId=community-abc
```

#### Get Specific Design

```bash
GET /api/designs/{id}
```

#### Get Specific Spec

```bash
GET /api/specs/{id}
```

## Using Design Specifications

The generated specifications are designed to be **input for other tools**, not final visual output. Here's how to use them:

### 1. AI Image Generators

Use the specification as a prompt for:
- **DALL-E**: Convert motifs and colors into a detailed prompt
- **Midjourney**: Use style keywords and visual descriptions
- **Stable Diffusion**: Combine elements into structured prompts

Example prompt from a spec:
```
Create a geometric sigil featuring: 1) Interlocking hexagons representing
modular thinking, 2) A binary tree merging organic and digital forms,
3) An eight-pointed star with open center. Color palette: Deep Space
(#2D3142), Cyber Cyan (#00B4D8), Sky Blue (#90E0EF). Style: geometric,
modern, technical, balanced.
```

### 2. Graphic Design Tools

Import the specification into:
- **Figma**: Use color palette and motif descriptions
- **Adobe Illustrator**: Create vector graphics from visual descriptions
- **Canva**: Design templates based on style keywords

### 3. Custom Visualization

```typescript
// Example: Using the spec in a custom renderer
const spec = await fetch('/api/specs/abc123').then(r => r.json());

// Extract structured data
const { motifs, colorPalette, styleKeywords } = spec.data;

// Use in your custom visualization logic
motifs.forEach(motif => {
  renderMotif(motif.visualDescription, colorPalette[0].hex);
});
```

### 4. Avatar Systems

Integrate with avatar generation systems:
```typescript
async function generateAvatar(memberId: string) {
  // Get design spec from our API
  const designs = await fetch(`/api/designs?memberId=${memberId}`);
  const spec = designs.data[0].specs[0];

  // Pass to avatar generator
  return avatarGenerator.create({
    colors: spec.colorPaletteJson.map(c => c.hex),
    style: spec.styleKeywordsJson.join(', '),
    elements: spec.motifsJson.map(m => m.visualDescription)
  });
}
```

## Development

### Database Management

```bash
# View database in Prisma Studio
npm run db:studio

# Reset database (WARNING: deletes all data)
./scripts/reset-db.sh

# Create new migration
npm run db:migrate

# Push schema changes without migration
npm run db:push
```

### Docker Commands

```bash
# Start containers
npm run docker:up

# Stop containers
npm run docker:down

# View logs
docker-compose logs -f
```

### Project Structure

```
avatar-identity-sigil-designer/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── designs/      # Design endpoints
│   │   └── specs/        # Spec endpoints
│   ├── designs/          # Design pages
│   │   ├── new/         # Create design
│   │   ├── [id]/        # View design
│   │   └── page.tsx     # List designs
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/            # React components
│   └── DesignSpecCard.tsx
├── lib/                   # Core libraries
│   ├── prisma.ts         # Prisma client
│   ├── llm-service.ts    # LLM integration
│   └── types.ts          # TypeScript types
├── prisma/               # Database
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed data
├── scripts/              # Utility scripts
│   ├── setup.sh         # Initial setup
│   └── reset-db.sh      # Database reset
└── docker-compose.yml    # Docker configuration
```

## Configuration

### LLM Provider

By default, the system uses OpenAI GPT-4o. To use a different provider:

1. Update `lib/llm-service.ts`
2. Add new environment variables to `.env`
3. Implement the provider's API

Example for Anthropic Claude:
```typescript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Update generateSigilSpec() to use Anthropic API
```

### Customizing Prompts

Edit the `SYSTEM_PROMPT` in `lib/llm-service.ts` to:
- Change the design style
- Add domain-specific knowledge
- Modify the output format

## Deployment

### Environment Variables

Ensure these are set in production:

```bash
DATABASE_URL="postgresql://user:password@host:5432/dbname"
OPENAI_API_KEY="sk-..."
NODE_ENV="production"
```

### Deployment Platforms

**Vercel** (Recommended):
```bash
npm install -g vercel
vercel --prod
```

**Railway**:
- Connect PostgreSQL addon
- Set environment variables
- Deploy from GitHub

**Docker**:
```bash
docker build -t sigil-designer .
docker run -p 3000:3000 sigil-designer
```

## Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review example seed data

## Roadmap

- [ ] Multiple design iterations per request
- [ ] Community-shared design templates
- [ ] Export to SVG/PNG directly
- [ ] Integration with popular avatar systems
- [ ] Batch design generation API
- [ ] Design versioning and history
- [ ] Collaborative design refinement

---

Built with ❤️ using Next.js, TypeScript, and AI
