import { useEffect } from 'react'
import type { TypeSize } from '../domain/types'

export function useTypeSize(size: TypeSize): void {
  useEffect(() => {
    document.documentElement.dataset.type = size
  }, [size])
}
