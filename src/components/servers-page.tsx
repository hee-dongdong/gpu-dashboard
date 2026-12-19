import { useState } from "react"
import { ChevronDown, ChevronRight, CircleX } from "lucide-react"

import { FavoriteButton, favoritesFirst, useFavorites } from "@/components/favorite"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ERROR_TEXT, type Gpu, type Server, gb, kst } from "@/lib/data"

const inUse = (gpu: Gpu) => gpu.users.length > 0

/** "NVIDIA RTX A6000" -> "RTX A6000". 한 서버에 모델이 섞여 있으면 모두 적는다. */
const models = (server: Server) =>
  [...new Set(server.gpus.map((gpu) => gpu.model.replace(/^NVIDIA /, "")))].join(
    ", "
  )

export function ServersPage({ servers }: { servers: Server[] }) {
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set())
  const [favorites, toggleFavorite] = useFavorites("gpu-dashboard-fav-servers")

  const toggle = (name: string) => {
    const next = new Set(folded)
    if (!next.delete(name)) next.add(name)
    setFolded(next)
  }
  const up = servers.filter((server) => server.ok)
  const gpus = up.flatMap((server) => server.gpus)

  return (
    <section>
      <h1 className="sr-only">서버</h1>
      <div className="mb-3 flex items-center gap-2">
        <p className="text-sm">
          GPU {gpus.length}장 중 {gpus.filter(inUse).length}장 사용 중
        </p>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          onClick={() => setFolded(new Set())}
        >
          모두 펼치기
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setFolded(new Set(up.map((server) => server.name)))}
        >
          모두 접기
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">GPU</TableHead>
            <TableHead>메모리 (GB)</TableHead>
            <TableHead className="w-16 text-right">사용률</TableHead>
            <TableHead>사용자 (GB)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {favoritesFirst(servers, (server) => favorites.has(server.name)).map((server) => {
            const open = server.ok && !folded.has(server.name)
            return [
              <TableRow key={server.name} className="bg-muted/50">
                <TableCell colSpan={4}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <FavoriteButton
                      name={server.name}
                      on={favorites.has(server.name)}
                      onToggle={() => toggleFavorite(server.name)}
                    />
                    {server.ok ? (
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => toggle(server.name)}
                        className="flex items-center gap-1 rounded-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {open ? (
                          <ChevronDown className="size-4" aria-hidden />
                        ) : (
                          <ChevronRight className="size-4" aria-hidden />
                        )}
                        {server.name}
                      </button>
                    ) : (
                      <span className="pl-5 font-medium">{server.name}</span>
                    )}
                    {server.ok ? (
                      <>
                        <span className="text-muted-foreground">
                          {models(server)}
                        </span>
                        <span className="ml-auto tabular-nums">
                          {server.gpus.filter(inUse).length} /{" "}
                          {server.gpus.length} 사용 중
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="flex items-center gap-1 text-destructive">
                          <CircleX className="size-4" aria-hidden />
                          {ERROR_TEXT[server.error ?? "unreachable"]}
                        </span>
                        <span className="ml-auto text-muted-foreground">
                          {server.last_ok_at
                            ? `마지막 정상 ${kst(server.last_ok_at)}`
                            : "정상 수집 기록 없음"}
                        </span>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>,
              ...(open
                ? server.gpus.map((gpu) => (
                    <TableRow key={`${server.name}/${gpu.index}`}>
                      <TableCell className="tabular-nums">{gpu.index}</TableCell>
                      <TableCell>
                        <div className="flex min-w-28 items-center gap-3">
                          <Progress
                            className="max-w-40"
                            aria-label="메모리 사용 비율"
                            value={
                              gpu.mem_used_mib !== null && gpu.mem_total_mib
                                ? (gpu.mem_used_mib / gpu.mem_total_mib) * 100
                                : 0
                            }
                          />
                          <span className="tabular-nums whitespace-nowrap">
                            {gb(gpu.mem_used_mib)} / {gb(gpu.mem_total_mib)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {gpu.util_pct === null ? "?" : `${gpu.util_pct}%`}
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        {gpu.users
                          .map((user) => `${user.user} ${gb(user.mem_mib)}`)
                          .join(", ")}
                      </TableCell>
                    </TableRow>
                  ))
                : []),
            ]
          })}
        </TableBody>
      </Table>
    </section>
  )
}
