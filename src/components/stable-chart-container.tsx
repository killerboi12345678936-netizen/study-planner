"use client"

import React from "react"
import { ResponsiveContainer } from "recharts"

interface StableChartContainerProps {
  children: React.ReactNode
}

const StableChart = React.memo(
  ({ children }: StableChartContainerProps) => {
    return (
      <ResponsiveContainer width="100%" height={300}>
        {children}
      </ResponsiveContainer>
    )
  },
  (prevProps, nextProps) => {
    // This is a custom comparison function.
    // It will prevent re-rendering as long as the children are the same type.
    // This is safe because we know we are only using it for recharts.
    return (
      (prevProps.children as React.ReactElement).type ===
      (nextProps.children as React.ReactElement).type
    )
  }
)

StableChart.displayName = 'StableChart';

export const StableChartContainer = StableChart;
