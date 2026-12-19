import { useState } from "react"
import { Check, CircleX, Search } from "lucide-react"

import { FavoriteButton, favoritesFirst, useFavorites } from "@/components/favorite"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { SlurmNode } from "@/lib/data"

const ALL = "all"
/** 작업을 받을 수 없는 상태 (예: DOWN, DOWN+DRAIN, IDLE+DRAIN, DOWN+NOT_RESPONDING) */
const unavailable = (state: string) => /DOWN|DRAIN|FAIL|NOT_RESPONDING/.test(state)
/** 지금 바로 쓸 수 있는 GPU 가 남은 노드: 빈 GPU 가 있고, 작업을 받을 수 있는 상태 */
const free = (node: SlurmNode) =>
  node.gpus_used < node.gpus_total && !unavailable(node.state)

export function SlurmPage({ nodes }: { nodes: SlurmNode[] | null }) {
  const [query, setQuery] = useState("")
  const [partition, setPartition] = useState(ALL)
  const [favorites, toggleFavorite] = useFavorites("gpu-dashboard-fav-slurm")

  if (nodes === null) {
    return (
      <section>
        <h1 className="sr-only">Slurm</h1>
        <p role="alert" className="text-sm text-destructive">
          수집할 때 Slurm이 응답하지 않아 노드 현황이 없습니다.
        </p>
      </section>
    )
  }

  const partitions = [...new Set(nodes.map((node) => node.partition))].sort()
  const word = query.trim().toLowerCase()
  const shown = favoritesFirst(
    nodes.filter(
      (node) =>
        (partition === ALL || node.partition === partition) &&
        node.node.toLowerCase().includes(word)
    ),
    (node) => favorites.has(node.node)
  )
  const sum = (pick: (node: SlurmNode) => number) =>
    shown.reduce((total, node) => total + pick(node), 0)

  return (
    <section>
      <h1 className="sr-only">Slurm</h1>
      <div className="mb-3 flex gap-2">
        <InputGroup>
          <InputGroupInput
            aria-label="노드 이름 검색"
            placeholder="노드 이름"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
        </InputGroup>
        <Select value={partition} onValueChange={setPartition}>
          <SelectTrigger className="w-48 shrink-0" aria-label="파티션">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>모든 파티션</SelectItem>
            {partitions.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>노드</TableHead>
            <TableHead className="hidden sm:table-cell">파티션</TableHead>
            <TableHead className="hidden sm:table-cell">GPU</TableHead>
            <TableHead>사용 중</TableHead>
            <TableHead>상태</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((node) => (
            <TableRow
              key={node.node}
              className={
                free(node)
                  ? "bg-green-100 hover:bg-green-200/70 dark:bg-green-900/40 dark:hover:bg-green-900/60"
                  : undefined
              }
            >
              <TableCell className="font-medium">
                <div className="flex items-center gap-1">
                  <FavoriteButton
                    name={node.node}
                    on={favorites.has(node.node)}
                    onToggle={() => toggleFavorite(node.node)}
                  />
                  {node.node}
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {node.partition}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {node.gpu_model}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Progress
                    className="hidden max-w-24 sm:flex"
                    aria-label="GPU 사용 비율"
                    value={(node.gpus_used / node.gpus_total) * 100}
                  />
                  <span className="tabular-nums whitespace-nowrap">
                    {node.gpus_used} / {node.gpus_total}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span
                  className={
                    unavailable(node.state)
                      ? "flex items-center gap-1 text-destructive"
                      : "flex items-center gap-1"
                  }
                >
                  {unavailable(node.state) ? (
                    <CircleX className="size-4" aria-hidden />
                  ) : (
                    <Check className="size-4" aria-hidden />
                  )}
                  {node.state}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-3 text-sm text-muted-foreground">
        {shown.length === 0
          ? "조건에 맞는 노드가 없습니다."
          : `노드 ${shown.length}개 · GPU ${sum((node) => node.gpus_total)}장 중 ${sum((node) => node.gpus_used)}장 사용 중`}
      </p>
    </section>
  )
}
