
"use client"

import * as React from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button, ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function FloatingSidebar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "fixed left-0 top-1/2 z-50 -translate-y-1/2",
        className
      )}
    >
        <TooltipProvider delayDuration={0}>
      <div
        className="flex h-full items-center justify-center bg-transparent"
      >
        <div
          className="mx-4 flex flex-col items-center gap-2 rounded-full border bg-card/50 p-2 backdrop-blur-sm"
        >
          {children}
        </div>
      </div>
      </TooltipProvider>
    </div>
  )
}

interface SidebarButtonProps extends ButtonProps {
  tooltip: string;
  isActive?: boolean;
}

export const SidebarButton = React.forwardRef<HTMLButtonElement, SidebarButtonProps>(
  ({ tooltip, isActive, children, ...props }, ref) => {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            ref={ref}
            variant={isActive ? "default" : "ghost"}
            size="icon"
            className={cn(
                "h-10 w-10 rounded-full",
                isActive && "shadow-lg shadow-primary/20"
            )}
            {...props}
          >
            {children}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right" align="center">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    );
  }
);
SidebarButton.displayName = 'SidebarButton';

