// data.json 의 모양과, 그것을 읽어 오는 함수, 화면 표시용 변환 함수

export type GpuUser = { user: string; mem_mib: number }
export type Gpu = {
  index: number
  model: string
  mem_used_mib: number | null
  mem_total_mib: number | null
  util_pct: number | null
  users: GpuUser[]
}
export type ServerError = "unreachable" | "auth" | "timeout" | "gpu_error"
export type Server = {
  name: string
  ok: boolean
  error: ServerError | null
  last_ok_at: string | null
  gpus: Gpu[]
}
export type SlurmNode = {
  node: string
  partition: string
  gpu_model: string
  gpus_used: number
  gpus_total: number
  state: string
}
export type Data = {
  collected_at: string
  servers: Server[]
  slurm: SlurmNode[] | null
}

// 저장소 주인은 사이트 주소(<계정>.github.io)에서 읽는다. 공개되는 소스에 계정 이름을 적지 않기 위해서다.
// 개발할 때는 VITE_DATA_URL 로 다른 주소(예: /data.json)를 지정할 수 있다.
const DATA_URL: string =
  import.meta.env.VITE_DATA_URL ??
  `https://api.github.com/repos/${location.hostname.split(".")[0]}/gpu-dashboard-data/contents/data.json`

/** 토큰 자체가 문제라서 다시 입력받아야 하는 실패 */
export class TokenError extends Error {}

export async function fetchData(token: string): Promise<Data> {
  let response: Response
  try {
    response = await fetch(DATA_URL, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.raw+json",
      },
    })
  } catch {
    throw new Error("GitHub에 연결하지 못했습니다.")
  }
  if (response.status === 401)
    throw new TokenError("토큰이 틀렸거나 만료됐습니다.")
  if (response.status === 404)
    throw new TokenError("이 토큰으로는 데이터 저장소를 읽을 수 없습니다.")
  if (!response.ok) throw new Error(`GitHub 응답 오류 (${response.status})`)
  return response.json()
}

export const ERROR_TEXT: Record<ServerError, string> = {
  unreachable: "접속 안 됨",
  auth: "인증 실패",
  timeout: "응답 시간 초과",
  gpu_error: "GPU 조회 실패",
}

/** 31736 MiB -> "31.0" (GB) */
export const gb = (mib: number | null) =>
  mib === null ? "?" : (mib / 1024).toFixed(1)

const KST = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

/** "2026-12-19T17:07:43+09:00" -> "12. 19. 17:07 KST" (보는 곳의 시간대와 상관없이 KST) */
export const kst = (iso: string) => `${KST.format(new Date(iso))} KST`

/** 수집한 지 몇 분 지났는지 */
export const minutesSince = (iso: string, now: number) =>
  Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000))
