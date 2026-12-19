import { useState } from "react"
import { Star } from "lucide-react"

import { Button } from "@/components/ui/button"

/** 즐겨찾기한 이름들. 이 브라우저(localStorage)에만 저장하고, key 마다 따로 둔다. */
export function useFavorites(key: string) {
  const [names, setNames] = useState<ReadonlySet<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(key) ?? "[]"))
    } catch {
      return new Set() // 저장값이 깨졌으면 빈 목록으로 시작
    }
  })
  const toggle = (name: string) => {
    const next = new Set(names)
    if (!next.delete(name)) next.add(name)
    localStorage.setItem(key, JSON.stringify([...next]))
    setNames(next)
  }
  return [names, toggle] as const
}

/** 즐겨찾기를 맨 앞으로. 즐겨찾기끼리, 나머지끼리는 원래 순서를 지킨다. */
export const favoritesFirst = <T,>(items: T[], isFavorite: (item: T) => boolean) => [
  ...items.filter(isFavorite),
  ...items.filter((item) => !isFavorite(item)),
]

export function FavoriteButton({
  name,
  on,
  onToggle,
}: {
  name: string
  on: boolean
  onToggle: () => void
}) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-pressed={on}
      aria-label={`${name} 즐겨찾기`}
      title={on ? "즐겨찾기 해제" : "즐겨찾기"}
      onClick={onToggle}
    >
      <Star
        className={on ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}
        aria-hidden
      />
    </Button>
  )
}
