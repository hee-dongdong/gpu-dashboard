import { useEffect, useState } from "react"
import { TriangleAlert } from "lucide-react"

import { Navbar, type Page } from "@/components/navbar"
import { ServersPage } from "@/components/servers-page"
import { SlurmPage } from "@/components/slurm-page"
import { TokenForm } from "@/components/token-form"
import { type Data, TokenError, fetchData, kst, minutesSince } from "@/lib/data"

const TOKEN_KEY = "gpu-dashboard-token"
const REFRESH_MS = 60_000 // 수집은 10분마다지만, 새 결과를 늦지 않게 받으려고 1분마다 확인한다
const STALE_MINUTES = 25 // 수집이 두 번 넘게 빠지면 멈춘 것으로 본다

const currentPage = (): Page =>
  location.hash === "#/slurm" ? "slurm" : "servers"

export function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) ?? ""
  )
  const [tokenError, setTokenError] = useState("")
  const [data, setData] = useState<Data | null>(null)
  const [refreshError, setRefreshError] = useState("")
  const [now, setNow] = useState(Date.now)
  const [page, setPage] = useState(currentPage)

  useEffect(() => {
    const onHashChange = () => setPage(currentPage())
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  useEffect(() => {
    if (!token) return
    let stopped = false
    const load = async () => {
      try {
        const fresh = await fetchData(token)
        if (stopped) return
        setData(fresh)
        setRefreshError("")
      } catch (error) {
        if (stopped) return
        if (error instanceof TokenError) {
          forgetToken(error.message) // 토큰이 더는 통하지 않으면 입력 화면으로 돌아간다
          return
        }
        setRefreshError((error as Error).message) // 일시적인 실패면 마지막으로 받은 내용을 그대로 둔다
      }
      setNow(Date.now())
    }
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [token])

  function forgetToken(message = "") {
    localStorage.removeItem(TOKEN_KEY)
    setToken("")
    setData(null)
    setTokenError(message)
  }

  if (!token) {
    return (
      <>
        <Navbar />
        <TokenForm
          initialError={tokenError}
          onVerified={(verified, first) => {
            localStorage.setItem(TOKEN_KEY, verified)
            setData(first)
            setNow(Date.now())
            setTokenError("")
            setToken(verified)
          }}
        />
      </>
    )
  }

  const age = data ? minutesSince(data.collected_at, now) : 0
  return (
    <>
      <Navbar page={page} onForgetToken={() => forgetToken()} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        {data ? (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {kst(data.collected_at)} 수집 · {age}분 전
            </p>
            {age > STALE_MINUTES && (
              <p
                role="alert"
                className="mb-4 flex items-center gap-2 text-sm text-destructive"
              >
                <TriangleAlert className="size-4" aria-hidden />
                수집이 {STALE_MINUTES}분 넘게 멈춰 있습니다. 아래 내용은 지금
                상태가 아닐 수 있습니다.
              </p>
            )}
            {refreshError && (
              <p role="alert" className="mb-4 text-sm text-destructive">
                새로 받지 못했습니다: {refreshError} 1분 뒤 다시 시도합니다.
              </p>
            )}
            {/* 두 화면을 모두 그려 두고 하나만 보여서, 화면을 오가도 검색어와 접어 둔 상태가 남는다 */}
            <div hidden={page !== "servers"}>
              <ServersPage servers={data.servers} />
            </div>
            <div hidden={page !== "slurm"}>
              <SlurmPage nodes={data.slurm} />
            </div>
          </>
        ) : refreshError ? (
          <p role="alert" className="text-sm text-destructive">
            {refreshError} 1분 뒤 다시 시도합니다.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">불러오는 중</p>
        )}
      </main>
    </>
  )
}

export default App
