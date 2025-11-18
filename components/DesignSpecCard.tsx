import Link from 'next/link';
import { SigilMotif, ColorSymbol } from '@/lib/types';

interface DesignSpecCardProps {
  spec: {
    id: string;
    motifsJson: any;
    colorPaletteJson: any;
    styleKeywordsJson: any;
    descriptionMarkdown: string;
    createdAt: Date | string;
  };
  requestId: string;
}

export function DesignSpecCard({ spec, requestId }: DesignSpecCardProps) {
  const motifs = spec.motifsJson as unknown as SigilMotif[];
  const colorPalette = spec.colorPaletteJson as unknown as ColorSymbol[];
  const styleKeywords = spec.styleKeywordsJson as unknown as string[];

  return (
    <div className="border border-gray-300 dark:border-gray-700 rounded-lg p-6 hover:border-gray-400 dark:hover:border-gray-600 transition-colors">
      <div className="mb-4">
        <div className="flex gap-2 mb-3 flex-wrap">
          {styleKeywords.map((keyword, idx) => (
            <span
              key={idx}
              className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded"
            >
              {keyword}
            </span>
          ))}
        </div>

        {/* Color Palette */}
        <div className="flex gap-2 mb-4">
          {colorPalette.map((color, idx) => (
            <div
              key={idx}
              className="w-10 h-10 rounded"
              style={{ backgroundColor: color.hex }}
              title={`${color.name}: ${color.symbolism}`}
            />
          ))}
        </div>
      </div>

      {/* Motifs */}
      <div className="mb-4">
        <h3 className="font-semibold mb-2 text-sm text-gray-600 dark:text-gray-400">
          Symbolic Motifs
        </h3>
        <div className="space-y-2">
          {motifs.slice(0, 2).map((motif, idx) => (
            <div key={idx} className="text-sm">
              <span className="font-medium">{motif.name}:</span>{' '}
              <span className="text-gray-600 dark:text-gray-400">
                {motif.meaning}
              </span>
            </div>
          ))}
          {motifs.length > 2 && (
            <div className="text-sm text-gray-500">
              +{motifs.length - 2} more motifs
            </div>
          )}
        </div>
      </div>

      <Link
        href={`/designs/${requestId}`}
        className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
      >
        View full specification →
      </Link>
    </div>
  );
}
