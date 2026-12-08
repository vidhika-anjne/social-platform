import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MediaCarouselProps {
  urls: string[]
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)
}

export function MediaCarousel({ urls }: MediaCarouselProps) {
  const [index, setIndex] = useState(0)
  if (!urls || urls.length === 0) return null

  const currentUrl = urls[Math.min(index, urls.length - 1)]

  return (
    <div className="group relative mt-3 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
      {isVideoUrl(currentUrl) ? (
        <video
          src={currentUrl}
          controls
          className="max-h-[420px] w-full object-cover"
        />
      ) : (
        <img
          src={currentUrl}
          alt={`Post attachment ${index + 1}`}
          loading="lazy"
          className="max-h-[420px] w-full object-cover"
        />
      )}

      {urls.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + urls.length) % urls.length)}
            className="absolute top-1/2 left-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 hover:bg-black/80"
            aria-label="Previous media"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % urls.length)}
            className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 hover:bg-black/80"
            aria-label="Next media"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute right-0 bottom-2.5 left-0 flex justify-center gap-1.5">
            {urls.map((u, idx) => (
              <button
                key={u + idx}
                type="button"
                onClick={() => setIndex(idx)}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  idx === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                )}
                aria-label={`View slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
