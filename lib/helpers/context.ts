import { createContext, use } from 'react'
import defaultState from './default-state.js'
import type { SmartDataTableState } from '../types.js'

export const SmartDataTableContext =
  createContext<SmartDataTableState<unknown>>(defaultState)

export const useSmartDataTableContext = () => use(SmartDataTableContext)
