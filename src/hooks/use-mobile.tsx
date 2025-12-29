import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  // Default to `false` on the server, and `undefined` on the client until mounted.
  // This helps prevent hydration mismatches.
  const [isMobile, setIsMobile] = React.useState<boolean>(false)

  React.useEffect(() => {
    // This code now runs only on the client.
    const checkIsMobile = () => window.innerWidth < MOBILE_BREAKPOINT;
    
    // Set the initial value on mount
    setIsMobile(checkIsMobile());

    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    
    const onChange = () => {
      setIsMobile(checkIsMobile())
    }

    mql.addEventListener("change", onChange)
    
    return () => mql.removeEventListener("change", onChange)
  }, []) // Empty dependency array ensures this runs once on mount.

  return isMobile
}
