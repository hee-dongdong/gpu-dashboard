import { LogOut } from "lucide-react"
import { cn } from "cn"

import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"

export type Page = "servers" | "slurm"

const LINKS: { page: Page; href: string; label: string }[] = [
  { page: "servers", href: "#/", label: "서버" },
  { page: "slurm", href: "#/slurm", label: "Slurm" },
]

/** 위쪽 메뉴. page 를 주지 않으면(토큰 입력 화면) 이름과 테마 전환만 나온다. */
export function Navbar({
  page,
  onForgetToken,
}: {
  page?: Page
  onForgetToken?: () => void
}) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
        <span className="font-medium">GPU 현황</span>
        {page && (
          <nav className="flex gap-4 text-sm">
            {LINKS.map((link) => (
              <a
                key={link.page}
                href={link.href}
                aria-current={link.page === page ? "page" : undefined}
                className={cn(
                  "text-muted-foreground hover:text-foreground",
                  link.page === page && "font-medium text-foreground"
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
        <div className="ml-auto flex items-center gap-1">
          <ModeToggle />
          {onForgetToken && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="토큰 지우고 나가기"
              title="토큰 지우고 나가기"
              onClick={onForgetToken}
            >
              <LogOut />
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
