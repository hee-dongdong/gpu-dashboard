import { type FormEvent, useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { type Data, fetchData } from "@/lib/data"

/** 토큰을 받아 실제로 데이터를 읽어 본 뒤, 읽히면 onVerified 로 넘긴다. */
export function TokenForm({
  initialError,
  onVerified,
}: {
  initialError: string
  onVerified: (token: string, data: Data) => void
}) {
  const [value, setValue] = useState("")
  const [visible, setVisible] = useState(false)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(initialError)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const token = value.trim()
    if (!token || checking) return
    setChecking(true)
    setError("")
    try {
      onVerified(token, await fetchData(token))
    } catch (failure) {
      setError((failure as Error).message) // 입력한 값은 그대로 둔다
      setChecking(false)
    }
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Label htmlFor="token">GitHub 토큰</Label>
        <InputGroup>
          <InputGroupInput
            id="token"
            type={visible ? "text" : "password"}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby="token-help"
            autoFocus
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label={visible ? "토큰 숨기기" : "토큰 보기"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {error ? (
          <p id="token-help" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : (
          <p id="token-help" className="text-sm text-muted-foreground">
            데이터 저장소의 Contents 읽기 권한만 준 fine-grained 토큰. 이
            브라우저에만 저장됩니다.
          </p>
        )}
        <Button type="submit" disabled={checking || !value.trim()}>
          {checking ? "확인 중" : "확인"}
        </Button>
      </form>
    </main>
  )
}
